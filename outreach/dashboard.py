#!/usr/bin/env python3
"""Local dashboard for the Prescrivio outreach agent.

Shows the pipeline, today's activity, booked calls, warm replies and the
research queue straight from data/contacts.csv, data/needs_contact.csv and
data/state.json. Standard library only (Python 3.9+).

    python3 dashboard.py                  # live dashboard on 127.0.0.1:8787
    python3 dashboard.py --port 8899
    python3 dashboard.py --export reports/dashboard.html
    python3 agent.py run                  # also refreshes reports/dashboard.html

Every agent run writes a standalone snapshot to reports/dashboard.html, so the
same view is available without starting a server.
"""

from __future__ import annotations

import argparse
import csv
import datetime as dt
import html
import json
import urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "data"
REPORT_DIR = ROOT / "reports"
CONFIG_PATH = ROOT / "config.json"
CONTACTS_PATH = DATA_DIR / "contacts.csv"
NEEDS_PATH = DATA_DIR / "needs_contact.csv"
STATE_PATH = DATA_DIR / "state.json"

IST = dt.timezone(dt.timedelta(hours=5, minutes=30), "IST")

STAGE_LABELS = {
    "new": "New",
    "contacted": "Contacted",
    "followed_up": "Followed up",
    "interested": "Interested",
    "booking_offered": "Booking sent",
    "booked": "Booked",
    "not_interested": "Not interested",
    "unsubscribed": "Unsubscribed",
    "bounced": "Bounced",
    "closed": "Closed",
}
OPEN_STAGES = ("new", "contacted", "followed_up", "interested", "booking_offered")
FUNNEL = [("new", "New"), ("contacted", "Contacted"), ("followed_up", "Followed up"),
          ("booking_offered", "Booking sent"), ("booked", "Booked")]


# --------------------------------------------------------------------------- #
# Data
# --------------------------------------------------------------------------- #

def read_rows(path: Path) -> List[Dict[str, str]]:
    if not path.exists():
        return []
    rows: List[Dict[str, str]] = []
    with path.open("r", encoding="utf-8", newline="") as handle:
        for raw in csv.DictReader(handle):
            row = {key: (value or "").strip() for key, value in raw.items() if key}
            if any(row.values()):
                rows.append(row)
    return rows


def read_json(path: Path, fallback: Dict[str, Any]) -> Dict[str, Any]:
    if not path.exists():
        return fallback
    try:
        value = json.loads(path.read_text(encoding="utf-8"))
        return value if isinstance(value, dict) else fallback
    except json.JSONDecodeError:
        return fallback


def number(value: Any) -> int:
    try:
        return int(str(value).strip())
    except (TypeError, ValueError):
        return 0


def load_inputs(demo: bool = False) -> Dict[str, Any]:
    if demo:
        return demo_inputs()
    today = dt.datetime.now(IST).date()
    config = read_json(CONFIG_PATH, {})
    state = read_json(STATE_PATH, {})
    contacts = read_rows(CONTACTS_PATH)
    needs = read_rows(NEEDS_PATH)
    reports = sorted((p.name for p in REPORT_DIR.glob("*.md")), reverse=True)[:12]
    return {
        "today": today.isoformat(),
        "generated_at": dt.datetime.now(IST).strftime("%d %b %Y, %H:%M IST"),
        "config": config,
        "contacts": contacts,
        "needs": needs,
        "state": state,
        "reports": reports,
    }


def demo_inputs() -> Dict[str, Any]:
    """Illustrative data for reviewing the layout - never written to the CSVs."""
    today = dt.datetime.now(IST).date()

    def day(offset: int) -> str:
        return (today - dt.timedelta(days=offset)).isoformat()

    def row(company: str, domain: str, industry: str, country: str, score: int,
            stage: str, offset: int, **extra: str) -> Dict[str, str]:
        base = {
            "id": "DEMO-" + company[:4].upper(),
            "company": company,
            "domain": domain,
            "website": "https://" + domain,
            "industry": industry,
            "country": country,
            "contact_name": extra.get("contact_name", ""),
            "contact_title": "",
            "email": extra.get("email", "info@" + domain),
            "email_status": "public",
            "source": "query: " + industry,
            "discovered_at": day(offset + 2),
            "score": str(score),
            "stage": stage,
            "last_contact_at": day(offset) if stage != "new" else "",
            "next_followup_at": extra.get("next_followup_at", ""),
            "emails_sent": "0" if stage == "new" else "1",
            "booking_sent": "",
            "last_template": "",
            "last_subject": "",
            "reply_at": extra.get("reply_at", ""),
            "reply_type": extra.get("reply_type", ""),
            "booked_at": extra.get("booked_at", ""),
            "notes": extra.get("notes", ""),
        }
        return base

    contacts = [
        row("NovaCure Pharmaceuticals", "novacure-pharma.example", "pharmaceutical", "India", 82,
            "booked", 8, contact_name="Dr. Meera Rao", email="m.rao@novacure-pharma.example",
            reply_at=day(3), reply_type="booked", booked_at=day(1),
            notes="signals: formulation, stability | pages checked: 2"),
        row("Helix BioLabs", "helixbiolabs.example", "biotechnology", "United States", 76,
            "booking_offered", 6, reply_at=day(1), reply_type="interested",
            notes="signals: cell culture, r&d"),
        row("MedAxis Devices", "medaxis.example", "medical_device", "Germany", 78,
            "followed_up", 5, next_followup_at=day(-6),
            notes="signals: biocompatib, extractables"),
        row("Verde Nutraceuticals", "verdenutra.example", "nutraceutical", "United States", 71,
            "followed_up", 7, next_followup_at=day(-2),
            notes="signals: supplement, probiotic"),
        row("Aurelia Cosmetics", "aurelia-cosmetics.example", "cosmetics", "France", 64,
            "contacted", 3, notes="signals: skincare, stability stud"),
        row("GrainField Foods", "grainfield.example", "food_beverage", "Australia", 58,
            "contacted", 2, notes="signals: shelf life"),
        row("PureDose Pharma", "puredosepharma.example", "pharmaceutical", "United Kingdom", 69,
            "new", 0, notes="signals: method development, quality control"),
        row("Sanga Agro Sciences", "sanga-agro.example", "agrochemical", "India", 61,
            "new", 0, notes="signals: crop protection, formulation"),
        row("Bandra Specialty Chemicals", "bandra-chem.example", "specialty_chemical", "India", 44,
            "not_interested", 9, reply_at=day(4), reply_type="declined",
            notes="asked to be removed from the list"),
    ]
    needs = [
        {"company": "Kinetic Biologics", "domain": "kineticbio.example", "website": "https://kineticbio.example",
         "industry": "", "country": "", "source": "query: biotech outsourcing",
         "discovered_at": day(1), "reason": "no public business email on site",
         "suggested_action": "Find a named R&D or regulatory contact and add them to contacts.csv"},
        {"company": "Alba Dermatology", "domain": "albaderm.example", "website": "https://albaderm.example",
         "industry": "", "country": "", "source": "query: cosmetic testing",
         "discovered_at": day(1), "reason": "site unreachable", "suggested_action": "Retry later"},
        {"company": "SinoMed Devices", "domain": "sinomed.example", "website": "https://sinomed.example",
         "industry": "", "country": "", "source": "query: medical device testing",
         "discovered_at": day(0), "reason": "awaiting_contact_detail",
         "suggested_action": "Research the site for a public business inbox"},
    ]
    state = {
        "last_run": dt.datetime.now(IST).replace(microsecond=0).isoformat(),
        "sent": {day(offset): count for offset, count in enumerate(
            [9, 12, 0, 11, 14, 8, 15, 13, 10, 12, 15, 11, 14, 6])},
        "suppression": [{"email": "info@bandra-chem.example", "reason": "declined", "at": day(4)}],
        "escalations": [
            {"email": "m.rao@novacure-pharma.example", "company": "NovaCure Pharmaceuticals",
             "subject": "Re: analytical capacity for your pipeline",
             "reason": "ready for the intro call", "at": day(1)},
            {"email": "info@helixbiolabs.example", "company": "Helix BioLabs",
             "subject": "Re: bioanalytical capacity",
             "reason": "reply needs a human answer", "at": day(1)},
        ],
        "runs": [
            {"at": day(offset) + "T10:02:00+05:30", "mode": "live",
             "counts": {"contacted": c, "interested": max(0, c // 6), "booked": 1 if offset == 1 else 0},
             "errors": []}
            for offset, c in [(1, 6), (2, 14), (3, 11), (4, 15), (5, 13)]
        ],
        "processed_ids": [],
        "threads": {},
    }
    return {
        "today": today.isoformat(),
        "generated_at": dt.datetime.now(IST).strftime("%d %b %Y, %H:%M IST"),
        "demo": True,
        "config": read_json(CONFIG_PATH, {}),
        "contacts": contacts,
        "needs": needs,
        "state": state,
        "reports": ["2026-11-28.md", "2026-11-27.md", "2026-11-26.md"],
    }


# --------------------------------------------------------------------------- #
# Derived metrics
# --------------------------------------------------------------------------- #

def summary(inputs: Dict[str, Any]) -> Dict[str, Any]:
    contacts = inputs["contacts"]
    state = inputs["state"]
    config = inputs["config"]
    counts: Dict[str, int] = {}
    for row in contacts:
        stage = row.get("stage") or "new"
        counts[stage] = counts.get(stage, 0) + 1
    contacted = sum(count for stage, count in counts.items()
                    if stage in ("contacted", "followed_up", "booking_offered", "booked",
                                 "not_interested", "unsubscribed", "closed", "interested"))
    replies = len([row for row in contacts if row.get("reply_at")])
    booked = counts.get("booked", 0)
    sent_today = number(state.get("sent", {}).get(inputs["today"], 0))
    limit = number((config.get("sending") or {}).get("daily_limit")) or 15
    return {
        "counts": counts,
        "total": len(contacts),
        "contacted": contacted,
        "replies": replies,
        "booked": booked,
        "open": sum(count for stage, count in counts.items() if stage in OPEN_STAGES),
        "needs": len(inputs["needs"]),
        "sent_today": sent_today,
        "limit": limit,
        "reply_rate": round(100 * replies / contacted) if contacted else 0,
        "book_rate": round(100 * booked / replies) if replies else 0,
        "suppressed": len(state.get("suppression", [])),
    }


def sector_rows(contacts: List[Dict[str, str]]) -> List[Tuple[str, int, int, int]]:
    groups: Dict[str, Dict[str, int]] = {}
    for row in contacts:
        if row.get("stage") in ("new", "", None):
            continue
        key = row.get("industry") or "other"
        group = groups.setdefault(key, {"contacted": 0, "replies": 0, "booked": 0})
        group["contacted"] += 1
        if row.get("reply_at"):
            group["replies"] += 1
        if row.get("stage") == "booked":
            group["booked"] += 1
    out = [(key, value["contacted"], value["replies"], value["booked"])
           for key, value in groups.items()]
    out.sort(key=lambda item: -item[1])
    return out


# --------------------------------------------------------------------------- #
# HTML
# --------------------------------------------------------------------------- #

def esc(value: Any) -> str:
    return html.escape("" if value is None else str(value))


def pill(stage: str) -> str:
    key = stage if stage in STAGE_LABELS else "new"
    return '<span class="pill st-%s">%s</span>' % (key, esc(STAGE_LABELS.get(key, key)))


def pretty_date(value: str) -> str:
    value = (value or "").strip()
    if not value:
        return "&mdash;"
    return esc(value[:10])


def kpi(label: str, value: Any, note: str = "", tone: str = "") -> str:
    return ('<div class="kpi%s"><span class="kpi-label">%s</span>'
            '<strong class="kpi-value">%s</strong>'
            '<span class="kpi-note">%s</span></div>') % (
        " tone-" + tone if tone else "", esc(label), esc(value), note)


CSS = """
:root{
  --ink:#0a1927; --ink-2:#26384a; --muted:#586b7d; --line:#e2e8ee;
  --bg:#f5f8fa; --card:#ffffff; --brand:#1454a8; --brand-2:#1a63c7;
  --brand-soft:#eaf1fc; --amber:#a36100; --amber-soft:#fcf1dd;
  --red:#b42318; --red-soft:#fdecea; --blue:#1d4ed8; --blue-soft:#e8eefc;
  --violet:#5b21b6; --violet-soft:#f1eafd; --teal:#0a8481; --teal-soft:#e3f4f3;
}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--ink);
  font:14px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Roboto,Helvetica,Arial,sans-serif;
  -webkit-font-smoothing:antialiased}
a{color:var(--brand)}
.wrap{max-width:1200px;margin:0 auto;padding:0 24px}
header.top{background:#0b2034;color:#e9f1f8;border-bottom:1px solid #163049}
.top-inner{display:flex;align-items:center;justify-content:space-between;gap:24px;padding:14px 0;flex-wrap:wrap}
.brand{font-size:17px;font-weight:700;letter-spacing:-.01em;display:flex;align-items:center;gap:9px}
.brand .dot{width:9px;height:9px;border-radius:50%;background:#3fd0c9;box-shadow:0 0 0 4px rgba(63,208,201,.18)}
.brand span{color:#7fb0f0;font-weight:500}
nav.links{display:flex;gap:20px;flex-wrap:wrap}
nav.links a{color:#a9c1d4;text-decoration:none;font-size:13px}
nav.links a:hover{color:#fff}
.demo-banner{background:var(--amber-soft);border-bottom:1px solid #f0dcbd;color:#6b4200;font-size:12.5px}
.demo-banner .wrap{padding-top:8px;padding-bottom:8px}
main.wrap{padding-top:26px;padding-bottom:60px}
.page-head{display:flex;align-items:flex-end;justify-content:space-between;gap:20px;flex-wrap:wrap;margin-bottom:22px}
h1{font-size:24px;margin:0 0 4px;letter-spacing:-.02em}
.sub{color:var(--muted);font-size:12.5px}
.sub b{color:var(--ink-2);font-weight:600}
section.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:20px 22px;margin-bottom:18px;
  box-shadow:0 1px 2px rgba(16,36,31,.03)}
section.card h2{font-size:14.5px;margin:0 0 4px;letter-spacing:-.01em}
section.card .hint{color:var(--muted);font-size:12.5px;margin:0 0 16px}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(168px,1fr));gap:14px;margin-bottom:18px}
.kpi{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px 18px;
  display:flex;flex-direction:column;gap:3px}
.kpi-label{font-size:10.5px;text-transform:uppercase;letter-spacing:.09em;color:var(--muted);font-weight:600}
.kpi-value{font-size:27px;font-weight:700;letter-spacing:-.02em;line-height:1.15}
.kpi-note{font-size:12px;color:var(--muted)}
.tone-booked .kpi-value{color:var(--teal)}
.tone-warm .kpi-value{color:var(--amber)}
.tone-alert .kpi-value{color:var(--red)}
.grid2{display:grid;grid-template-columns:1.15fr .85fr;gap:18px}
@media (max-width:900px){.grid2{grid-template-columns:1fr}}
.funnel-row{display:grid;grid-template-columns:110px 1fr 46px;align-items:center;gap:12px;padding:5px 0}
.funnel-row .lab{font-size:12.5px;color:var(--ink-2)}
.funnel-row .track{height:14px;background:#eef2f6;border-radius:99px;overflow:hidden}
.funnel-row .fill{height:100%;border-radius:99px;background:linear-gradient(90deg,var(--brand),var(--brand-2))}
.funnel-row .num{font-weight:600;font-size:13px;text-align:right;font-variant-numeric:tabular-nums}
.days{display:flex;align-items:flex-end;gap:6px;height:112px;padding-top:6px}
.day{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:5px;height:100%}
.day .bar{width:100%;max-width:22px;background:var(--brand-soft);border-radius:4px 4px 2px 2px;
  border:1px solid #cfe0f5;min-height:3px}
.day .bar.up{background:linear-gradient(180deg,#2bb6b0,#0a8481);border-color:#0a8481}
.day span{font-size:10px;color:var(--muted);font-variant-numeric:tabular-nums}
.empty{border:1px dashed #cfd8e1;border-radius:12px;padding:22px;color:var(--muted);font-size:13px;background:#fbfcfe}
.empty strong{display:block;color:var(--ink);font-size:14px;margin-bottom:4px}
table{width:100%;border-collapse:collapse;font-size:13px}
th{text-align:left;font-size:10.5px;text-transform:uppercase;letter-spacing:.07em;color:var(--muted);
  font-weight:600;padding:0 10px 8px;border-bottom:1px solid var(--line);white-space:nowrap}
td{padding:10px;border-bottom:1px solid #eef2f6;vertical-align:top}
tr:last-child td{border-bottom:0}
td.num,th.num{text-align:right;font-variant-numeric:tabular-nums}
th[data-sort]{cursor:pointer;user-select:none}
th[data-sort]:hover{color:var(--brand)}
.cell-company{font-weight:600}
.cell-sub{color:var(--muted);font-size:11.5px;font-weight:400;margin-top:1px}
.notes{max-width:260px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--ink-2);font-size:12.5px}
.pill{display:inline-block;padding:2px 9px;border-radius:99px;font-size:11px;font-weight:600;white-space:nowrap}
.st-new{background:#eef2f1;color:#3f5751}
.st-contacted{background:var(--blue-soft);color:var(--blue)}
.st-followed_up{background:var(--violet-soft);color:var(--violet)}
.st-interested,.st-booking_offered{background:var(--amber-soft);color:var(--amber)}
.st-booked{background:var(--teal-soft);color:var(--teal)}
.st-not_interested,.st-bounced{background:var(--red-soft);color:var(--red)}
.st-unsubscribed{background:#eceeed;color:#5d6b67}
.st-closed{background:#eef2f1;color:#5d6b67}
.score{font-weight:600;font-variant-numeric:tabular-nums}
.score.high{color:var(--brand)}
.overdue{color:var(--red);font-weight:600}
.toolbar{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:14px}
.chips{display:flex;gap:6px;flex-wrap:wrap}
.chip{border:1px solid var(--line);background:#fff;color:var(--ink-2);border-radius:99px;
  padding:4px 11px;font-size:12px;cursor:pointer;font-family:inherit}
.chip:hover{border-color:#b8c8d8}
.chip.active{background:var(--brand);border-color:var(--brand);color:#fff}
input.search{flex:1;min-width:190px;max-width:320px;padding:8px 12px;border:1px solid var(--line);
  border-radius:9px;font-size:13px;font-family:inherit;background:#fff;color:var(--ink)}
input.search:focus{outline:2px solid #c3d8f2;border-color:var(--brand-2)}
.count{color:var(--muted);font-size:12px;margin-left:auto}
.attention{display:grid;gap:10px}
.attention .item{border:1px solid var(--line);border-left:3px solid var(--amber);border-radius:10px;
  padding:11px 14px;display:flex;gap:14px;justify-content:space-between;align-items:flex-start;flex-wrap:wrap}
.attention .item.human{border-left-color:var(--red)}
.attention .who{font-weight:600;font-size:13px}
.attention .why{font-size:12.5px;color:var(--ink-2)}
.attention .when{font-size:11.5px;color:var(--muted);white-space:nowrap}
.list{display:flex;flex-wrap:wrap;gap:8px}
.tag{background:#f3f7fb;border:1px solid var(--line);border-radius:8px;padding:5px 9px;font-size:12px;color:var(--ink-2)}
footer.foot{color:var(--muted);font-size:12px;text-align:center;padding-top:8px}
.checklist{margin:10px 0 0;padding-left:18px;color:var(--ink-2);font-size:13px}
.checklist li{margin:3px 0}
.reports a{display:inline-block;margin:0 10px 8px 0;font-size:12.5px}
@media print{header.top,.toolbar,nav.links{display:none}body{background:#fff}section.card{break-inside:avoid}}
"""

JS = """
(function(){
  var rows = Array.prototype.slice.call(document.querySelectorAll('#pipeline tbody tr'));
  var chips = Array.prototype.slice.call(document.querySelectorAll('[data-stage-filter]'));
  var search = document.getElementById('q');
  var counter = document.getElementById('pipeline-count');
  var active = 'all';
  function apply(){
    var q = (search && search.value || '').toLowerCase().trim();
    var shown = 0;
    rows.forEach(function(row){
      var okStage = active === 'all' || row.getAttribute('data-stage') === active;
      var okText = !q || (row.getAttribute('data-text') || '').indexOf(q) !== -1;
      var show = okStage && okText;
      row.style.display = show ? '' : 'none';
      if (show) shown++;
    });
    if (counter) counter.textContent = shown + ' of ' + rows.length + ' contacts';
  }
  chips.forEach(function(chip){
    chip.addEventListener('click', function(){
      active = chip.getAttribute('data-stage-filter');
      chips.forEach(function(other){ other.classList.toggle('active', other === chip); });
      apply();
    });
  });
  if (search) search.addEventListener('input', apply);
  Array.prototype.forEach.call(document.querySelectorAll('th[data-sort]'), function(th){
    th.addEventListener('click', function(){
      var key = th.getAttribute('data-sort');
      var table = th.closest('table');
      var body = table.querySelector('tbody');
      var dir = th.getAttribute('data-dir') === 'asc' ? 'desc' : 'asc';
      th.setAttribute('data-dir', dir);
      var sorted = Array.prototype.slice.call(body.querySelectorAll('tr')).sort(function(a, b){
        var av = a.getAttribute('data-sort' + key) || '';
        var bv = b.getAttribute('data-sort' + key) || '';
        var cmp = av.localeCompare(bv, undefined, {numeric: true});
        return dir === 'asc' ? cmp : -cmp;
      });
      sorted.forEach(function(tr){ body.appendChild(tr); });
    });
  });
  apply();
})();
"""


def render(inputs: Dict[str, Any], live: bool = False) -> str:
    contacts = inputs["contacts"]
    needs = inputs["needs"]
    state = inputs["state"]
    config = inputs["config"]
    today = inputs["today"]
    demo = bool(inputs.get("demo"))
    stats = summary(inputs)
    counts = stats["counts"]
    sender = (config.get("sender") or {}).get("email", "not configured")
    booking = (config.get("booking") or {}).get("url", "")
    last_run = str(state.get("last_run") or "never")
    if last_run != "never":
        last_run = last_run.replace("T", " ")[:16]

    parts: List[str] = []
    parts.append('<!doctype html><html lang="en"><head><meta charset="utf-8">')
    parts.append('<meta name="viewport" content="width=device-width,initial-scale=1">')
    parts.append("<title>Prescrivio outreach &middot; dashboard</title>")
    parts.append('<meta http-equiv="refresh" content="60">' if live else "")
    parts.append("<style>" + CSS + "</style></head><body>")

    parts.append(
        '<header class="top"><div class="wrap top-inner">'
        '<div class="brand"><span class="dot"></span>Prescrivio <span>outreach</span></div>'
        '<nav class="links">'
        '<a href="#calls">Calls</a><a href="#attention">Attention</a>'
        '<a href="#pipeline">Pipeline</a><a href="#research">Research queue</a>'
        '<a href="#performance">Performance</a>'
        "</nav></div></header>"
    )
    if demo:
        parts.append('<div class="demo-banner"><div class="wrap">Sample data for design review. '
                     'Real numbers appear in <code>reports/dashboard.html</code> after the next agent run.'
                     "</div></div>")

    parts.append('<main class="wrap">')
    parts.append(
        '<div class="page-head"><div><h1>Pipeline overview</h1>'
        '<div class="sub">Sender <b>%s</b> &middot; last run <b>%s</b> &middot; updated %s</div></div>'
        '<div class="sub">%s</div></div>' % (
            esc(sender), esc(last_run), esc(inputs["generated_at"]),
            "Live &middot; refreshes every 60s" if live else "Snapshot")
    )

    parts.append('<div class="kpis">')
    parts.append(kpi("Contacts", stats["total"], "researched and stored"))
    parts.append(kpi("Emailed", stats["contacted"], "reply rate %d%%" % stats["reply_rate"]))
    parts.append(kpi("Replies", stats["replies"], "booked %d%% of replies" % stats["book_rate"], "warm"))
    parts.append(kpi("Calls booked", stats["booked"], "you attend these", "booked"))
    parts.append(kpi("Awaiting contact", stats["needs"], "no public inbox yet"))
    parts.append(kpi("Sent today", "%d / %d" % (stats["sent_today"], stats["limit"]),
                     "daily send limit", "alert" if stats["sent_today"] >= stats["limit"] else ""))
    parts.append("</div>")

    parts.append('<div class="grid2">')
    parts.append('<section class="card"><h2>Funnel</h2>'
                 '<p class="hint">Current stage of every contact, newest prospects included.</p>')
    peak = max([counts.get(key, 0) for key, _ in FUNNEL] + [1])
    for key, label in FUNNEL:
        count = counts.get(key, 0)
        width = max(2, round(100 * count / peak)) if count else 0
        parts.append('<div class="funnel-row"><span class="lab">%s</span>'
                     '<span class="track"><span class="fill" style="width:%d%%"></span></span>'
                     '<span class="num">%d</span></div>' % (esc(label), width, count))
    parts.append("</section>")

    parts.append('<section class="card"><h2>Emails sent</h2>'
                 '<p class="hint">Last 14 days, from the send counter.</p><div class="days">')
    sent = state.get("sent", {}) or {}
    base = dt.datetime.now(IST).date()
    series = [((base - dt.timedelta(days=offset)).isoformat(),
               number(sent.get((base - dt.timedelta(days=offset)).isoformat(), 0)))
              for offset in range(13, -1, -1)]
    series_peak = max([count for _, count in series] + [1])
    for day, count in series:
        height = max(3, round(78 * count / series_peak))
        parts.append('<div class="day" title="%s: %d emails"><div class="bar%s" style="height:%dpx">'
                     "</div><span>%s</span></div>" % (
                         esc(day), count, " up" if count else "", height, esc(day[8:])))
    parts.append("</div></section></div>")

    booked_rows = [row for row in contacts if row.get("stage") == "booked"]
    parts.append('<section class="card" id="calls"><h2>Intro calls booked</h2>'
                 '<p class="hint">The only part you need to attend. The agent has already confirmed '
                 "the slot and sent the invite.</p>")
    if booked_rows:
        parts.append("<table><thead><tr><th>Company</th><th>Contact</th><th>Booked</th>"
                     "<th>Notes</th></tr></thead><tbody>")
        for row in booked_rows:
            parts.append("<tr><td><div class='cell-company'>%s</div>"
                         "<div class='cell-sub'>%s</div></td>"
                         "<td>%s<div class='cell-sub'>%s</div></td>"
                         "<td>%s</td><td class='notes'>%s</td></tr>" % (
                             esc(row.get("company")), esc(row.get("domain")),
                             esc(row.get("contact_name") or "&mdash;"),
                             esc(row.get("email")), pretty_date(row.get("booked_at", "")),
                             esc(row.get("notes", ""))))
        parts.append("</tbody></table>")
    else:
        parts.append('<div class="empty"><strong>No calls booked yet</strong>'
                     "Warm replies become calls automatically - the agent sends two slots, a "
                     "scheduler link, or a calendar invite and records the confirmation here.</div>")
    parts.append("</section>")

    escalations = [item for item in state.get("escalations", [])
                   if item.get("reason") != "call booked - join the meeting"]
    parts.append('<section class="card" id="attention"><h2>Needs your attention</h2>'
                 '<p class="hint">Replies the agent will not answer on your behalf.</p>')
    if escalations:
        parts.append('<div class="attention">')
        for item in escalations[-12:][::-1]:
            human = "human" if "human" in str(item.get("reason", "")) else ""
            parts.append(
                '<div class="item %s"><div><div class="who">%s <span class="cell-sub">%s</span></div>'
                '<div class="why">%s</div></div>'
                '<div class="when">%s</div></div>' % (
                    human, esc(item.get("company")), esc(item.get("email")),
                    esc(item.get("reason")), pretty_date(str(item.get("at", "")))))
        parts.append("</div>")
    else:
        parts.append('<div class="empty"><strong>Nothing waiting on you</strong>'
                     "Booked calls and warm replies are listed above; anything needing a human "
                     "answer appears here.</div>")
    parts.append("</section>")

    parts.append('<section class="card" id="pipeline"><h2>Pipeline</h2>'
                 '<p class="hint">Every researched company, score and next action. '
                 "Click a header to sort.</p>")
    if contacts:
        parts.append('<div class="toolbar"><div class="chips">'
                     '<button class="chip active" data-stage-filter="all">All</button>')
        for key, label in FUNNEL + [("not_interested", "Not interested"),
                                    ("unsubscribed", "Unsubscribed")]:
            parts.append('<button class="chip" data-stage-filter="%s">%s</button>' % (
                key, esc(label)))
        parts.append('</div><input class="search" id="q" type="search" '
                     'placeholder="Search company, email, sector, country...">'
                     '<span class="count" id="pipeline-count"></span></div>')
        parts.append("<table><thead><tr>"
                     "<th data-sort='company'>Company</th><th>Email</th>"
                     "<th>Sector</th><th>Country</th><th class='num' data-sort='score'>Score</th>"
                     "<th>Stage</th><th>Last contact</th><th data-sort='follow'>Next follow-up</th>"
                     "<th>Research note</th></tr></thead><tbody>")
        ordered = sorted(contacts, key=lambda r: (-number(r.get("score")), r.get("company", "")))
        for row in ordered:
            stage = row.get("stage") or "new"
            follow = row.get("next_followup_at", "")
            overdue = bool(follow) and follow < today and stage in ("contacted", "followed_up")
            blob = " ".join([
                row.get("company", ""), row.get("email", ""), row.get("domain", ""),
                row.get("industry", ""), row.get("country", ""), row.get("notes", ""),
                stage,
            ]).lower()
            parts.append(
                '<tr data-stage="%s" data-text="%s" data-sortcompany="%s" '
                'data-sortscore="%06d" data-sortfollow="%s">'
                "<td><div class='cell-company'>%s</div><div class='cell-sub'>%s</div></td>"
                "<td><a href='mailto:%s'>%s</a></td>"
                "<td>%s</td><td>%s</td>"
                "<td class='num'><span class='score%s'>%s</span></td>"
                "<td>%s</td><td>%s</td>"
                "<td class='%s'>%s</td>"
                "<td class='notes' title='%s'>%s</td></tr>" % (
                    esc(stage), esc(blob), esc(row.get("company", "").lower()),
                    number(row.get("score")), esc(follow),
                    esc(row.get("company")), esc(row.get("domain")),
                    esc(row.get("email")), esc(row.get("email")),
                    esc(row.get("industry") or "&mdash;"), esc(row.get("country") or "&mdash;"),
                    " high" if number(row.get("score")) >= 70 else "",
                    esc(row.get("score") or "0"),
                    pill(stage), pretty_date(row.get("last_contact_at", "")),
                    "overdue" if overdue else "", pretty_date(follow),
                    esc(row.get("notes", "")), esc(row.get("notes", "")))
            )
        parts.append("</tbody></table>")
    else:
        parts.append('<div class="empty"><strong>The pipeline is empty</strong>'
                     "The first automated run will research companies and add them here. "
                     "To get moving:<ul class='checklist'>"
                     "<li>Add the Gmail app password so the agent can send and read replies.</li>"
                     "<li>Add a search API key so it can discover new companies.</li>"
                     "<li>Start a run from GitHub Actions, or run "
                     "<code>python3 agent.py run</code> here.</li></ul></div>")
    parts.append("</section>")

    parts.append('<section class="card" id="research"><h2>Research queue</h2>'
                 '<p class="hint">Discovered companies without a usable public business email.</p>')
    if needs:
        parts.append("<table><thead><tr><th>Company</th><th>Domain</th><th>Reason</th>"
                     "<th>Suggested next step</th><th>Found</th></tr></thead><tbody>")
        for row in needs[:40]:
            parts.append("<tr><td class='cell-company'>%s</td><td>%s</td><td>%s</td>"
                         "<td class='notes' title='%s'>%s</td><td>%s</td></tr>" % (
                             esc(row.get("company")), esc(row.get("domain")),
                             esc(row.get("reason")), esc(row.get("suggested_action", "")),
                             esc(row.get("suggested_action", "")),
                             pretty_date(row.get("discovered_at", ""))))
        parts.append("</tbody></table>")
    else:
        parts.append('<div class="empty"><strong>Queue is clear</strong>'
                     "Every discovered company already has a contact, or discovery has not run yet."
                     "</div>")
    parts.append("</section>")

    sectors = sector_rows(contacts)
    parts.append('<section class="card" id="performance"><h2>Performance by sector</h2>'
                 '<p class="hint">Contacted means at least one email was sent; booked counts '
                 "confirmed calls.</p>")
    if sectors:
        parts.append("<table><thead><tr><th>Sector</th><th class='num'>Contacted</th>"
                     "<th class='num'>Replies</th><th class='num'>Reply rate</th>"
                     "<th class='num'>Booked</th></tr></thead><tbody>")
        for key, contacted, replies, booked in sectors:
            rate = round(100 * replies / contacted) if contacted else 0
            parts.append("<tr><td>%s</td><td class='num'>%d</td><td class='num'>%d</td>"
                         "<td class='num'>%d%%</td><td class='num'>%d</td></tr>" % (
                             esc(key.replace("_", " ")), contacted, replies, rate, booked))
        parts.append("</tbody></table>")
    else:
        parts.append('<div class="empty"><strong>No sends yet</strong>'
                     "Sector performance appears once the first emails go out.</div>")
    parts.append("</section>")

    parts.append('<div class="grid2">')
    suppressed = state.get("suppression", [])
    parts.append('<section class="card"><h2>Suppressed</h2>'
                 '<p class="hint">Unsubscribes, declines and bounces. Never contacted again.</p>')
    if suppressed:
        parts.append('<div class="list">')
        for item in suppressed[-24:]:
            parts.append('<span class="tag">%s &middot; %s</span>' % (
                esc(item.get("email")), esc(item.get("reason"))))
        parts.append("</div>")
    else:
        parts.append('<div class="empty">No suppressions yet.</div>')
    parts.append("</section>")

    runs = state.get("runs", [])
    parts.append('<section class="card"><h2>Run history</h2>'
                 '<p class="hint">Each scheduled or manual run, newest first.</p>')
    if runs:
        parts.append("<table><thead><tr><th>Run</th><th class='num'>Sent</th>"
                     "<th class='num'>Replies</th><th class='num'>Booked</th></tr></thead><tbody>")
        for run in runs[-8:][::-1]:
            counts_run = run.get("counts", {}) if isinstance(run, dict) else {}
            parts.append("<tr><td>%s</td><td class='num'>%s</td><td class='num'>%s</td>"
                         "<td class='num'>%s</td></tr>" % (
                             esc(str(run.get("at", "")).replace("T", " ")[:16]),
                             esc(number(counts_run.get("contacted")) + number(counts_run.get("followed_up"))),
                             esc(number(counts_run.get("interested"))),
                             esc(number(counts_run.get("booked")))))
        parts.append("</tbody></table>")
    else:
        parts.append('<div class="empty">No runs recorded yet.</div>')
    parts.append("</section></div>")

    parts.append('<section class="card reports"><h2>Daily reports</h2>'
                 '<p class="hint">Full narrative for each run, in reports/.</p>')
    if inputs["reports"]:
        for name in inputs["reports"][:10]:
            if live:
                parts.append('<a href="/report/%s">%s</a>' % (
                    urllib.parse.quote(name), esc(name.replace(".md", ""))))
            else:
                parts.append('<span class="tag">%s</span>' % esc(name.replace(".md", "")))
    else:
        parts.append('<div class="empty">Reports appear after the first run.</div>')
    parts.append("</section>")

    parts.append('<footer class="foot">Reading %s, %s and %s &middot; %s</footer>' % (
        esc("data/contacts.csv"), esc("data/needs_contact.csv"), esc("data/state.json"),
        "live dashboard" if live else "snapshot"))
    parts.append("</main>")
    parts.append("<script>" + JS + "</script></body></html>")
    return "".join(parts)


# --------------------------------------------------------------------------- #
# Export + server
# --------------------------------------------------------------------------- #

def export_html(path: Path, demo: bool = False) -> Path:
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(render(load_inputs(demo=demo), live=False), encoding="utf-8")
    return path


class Handler(BaseHTTPRequestHandler):
    server_version = "PrescrivioDashboard/1.0"

    def send_body(self, status: int, body: str, content_type: str) -> None:
        data = body.encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self) -> None:  # noqa: N802 - BaseHTTPRequestHandler API
        path = urllib.parse.urlparse(self.path).path
        if path in ("/", "/index.html"):
            self.send_body(200, render(load_inputs(), live=True), "text/html; charset=utf-8")
            return
        if path == "/api/data":
            self.send_body(200, json.dumps(load_inputs(), indent=2), "application/json")
            return
        if path.startswith("/report/"):
            name = urllib.parse.unquote(path[len("/report/"):])
            target = REPORT_DIR / name
            if target.name == name and name.endswith(".md") and target.exists():
                self.send_body(200, target.read_text(encoding="utf-8"),
                               "text/plain; charset=utf-8")
                return
        self.send_body(404, "Not found", "text/plain; charset=utf-8")

    def log_message(self, fmt: str, *args: Any) -> None:
        pass


def serve(host: str, port: int) -> None:
    httpd = ThreadingHTTPServer((host, port), Handler)
    print("Outreach dashboard: http://%s:%d  (Ctrl+C to stop)" % (host, port))
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nstopped")
    finally:
        httpd.server_close()


def main(argv: Optional[List[str]] = None) -> int:
    parser = argparse.ArgumentParser(description="Prescrivio outreach dashboard")
    parser.add_argument("--export", metavar="PATH", help="write a standalone HTML snapshot")
    parser.add_argument("--demo", action="store_true", help="render sample data (design review)")
    parser.add_argument("--host", default="127.0.0.1", help="bind address (default 127.0.0.1)")
    parser.add_argument("--port", type=int, default=8787, help="port (default 8787)")
    args = parser.parse_args(argv)
    if args.export:
        target = Path(args.export).expanduser()
        export_html(target, demo=args.demo)
        print("Dashboard written to %s" % target)
        return 0
    serve(args.host, args.port)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
