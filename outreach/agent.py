#!/usr/bin/env python3
"""Prescrivio outreach agent - daily client research, cold email and call booking.

Daily pipeline
  1. discover   find candidate companies with the configured search API
  2. research   read each company's public website for contact + sector signals
  3. qualify    score the company against the ideal-client profile
  4. outreach   send a personalised first email over SMTP, schedule follow-ups
  5. replies    read the mailbox over IMAP, classify answers, book intro calls
  6. report     write reports/YYYY-MM-DD.md and email the owner a digest

Standard library only (Python 3.9+). Run `python3 agent.py check` first.

Commands
  python3 agent.py check                 validate config, templates and access
  python3 agent.py run                   the daily job (needs credentials)
  python3 agent.py run --dry-run         plan + render emails, change nothing
  python3 agent.py run --offline         no network at all, seeds only
  python3 agent.py selftest              smoke-test the internal helpers
"""

from __future__ import annotations

import argparse
import csv
import datetime as dt
import hashlib
import html
import imaplib
import json
import os
import re
import smtplib
import ssl
import sys
import tempfile
import time
import traceback
import urllib.error
import urllib.parse
import urllib.request
from email import message_from_bytes
from email.message import EmailMessage
from email.utils import formataddr, formatdate, make_msgid, parseaddr
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "data"
REPORT_DIR = ROOT / "reports"
CONFIG_PATH = ROOT / "config.json"
TEMPLATES_PATH = ROOT / "templates.json"
CONTACTS_PATH = DATA_DIR / "contacts.csv"
NEEDS_PATH = DATA_DIR / "needs_contact.csv"
STATE_PATH = DATA_DIR / "state.json"

IST = dt.timezone(dt.timedelta(hours=5, minutes=30), "IST")
UA = "Mozilla/5.0 (compatible; PrescrivioOutreach/1.0; +https://www.prescrivio.com)"

CONTACT_FIELDS = [
    "id", "company", "domain", "website", "industry", "country",
    "contact_name", "contact_title", "email", "email_status",
    "source", "discovered_at", "score", "stage",
    "last_contact_at", "next_followup_at", "emails_sent", "booking_sent",
    "last_template", "last_subject", "reply_at", "reply_type", "booked_at", "notes",
]

NEED_FIELDS = [
    "company", "domain", "website", "industry", "country",
    "source", "discovered_at", "reason", "suggested_action", "checked_at",
]

STAGES_OPEN = ("new", "contacted", "followed_up", "interested", "booking_offered")
STAGES_CLOSED = ("booked", "not_interested", "unsubscribed", "bounced", "closed")

DEFAULT_BLOCKED = {
    "linkedin.com", "facebook.com", "instagram.com", "twitter.com", "x.com", "youtube.com",
    "wikipedia.org", "reddit.com", "quora.com", "medium.com", "glassdoor.com", "indeed.com",
    "naukri.com", "amazon.com", "indiamart.com", "tradeindia.com", "alibaba.com",
    "crunchbase.com", "bloomberg.com", "reuters.com", "forbes.com", "researchgate.net",
    "nature.com", "sciencedirect.com", "pubmed.ncbi.nlm.nih.gov", "clutch.co", "goodfirms.co",
    "upwork.com", "fiverr.com", "github.com", "google.com", "apple.com", "microsoft.com",
    "yahoo.com", "bing.com", "duckduckgo.com", "tracxn.com", "zaubacorp.com", "tofler.in",
    "pitchbook.com", "owler.com", "apollo.io", "zoominfo.com", "dnb.com", "yellowpages.com",
    "justdial.com", "w3.org", "schema.org", "archive.org",
}

FREEMAIL = {
    "gmail.com", "googlemail.com", "yahoo.com", "yahoo.co.in", "yahoo.co.uk", "hotmail.com",
    "outlook.com", "live.com", "icloud.com", "aol.com", "protonmail.com", "proton.me",
    "gmx.com", "mail.com", "mail.ru", "yandex.com", "rediffmail.com", "zoho.com", "zoho.in",
}

BLOCKED_LOCALPARTS = {
    "noreply", "no-reply", "donotreply", "do-not-reply", "privacy", "abuse", "webmaster",
    "postmaster", "jobs", "careers", "hr", "unsubscribe", "bounce", "bounces", "mailer-daemon",
}
BUSINESS_PREFIXES = [
    "info", "contact", "hello", "enquiry", "enquiries", "business", "bd", "sales",
    "partnerships", "rnd", "r&d", "research", "regulatory", "quality", "office", "admin",
]

TLD_COUNTRY = {
    "uk": "United Kingdom", "de": "Germany", "fr": "France", "es": "Spain", "it": "Italy",
    "nl": "Netherlands", "ch": "Switzerland", "se": "Sweden", "dk": "Denmark", "be": "Belgium",
    "ie": "Ireland", "pl": "Poland", "ae": "United Arab Emirates", "sg": "Singapore",
    "sa": "Saudi Arabia", "au": "Australia", "ca": "Canada", "us": "United States",
    "in": "India", "jp": "Japan", "kr": "South Korea", "br": "Brazil", "mx": "Mexico",
    "za": "South Africa", "nz": "New Zealand", "at": "Austria", "no": "Norway",
    "fi": "Finland", "pt": "Portugal", "cz": "Czechia", "tr": "Turkey", "il": "Israel",
    "my": "Malaysia", "th": "Thailand", "id": "Indonesia", "vn": "Vietnam", "ph": "Philippines",
}

INTENT_SIGNALS = [
    "outsourc", "contract research", "contract manufactur", "collaborat", "partner",
    "method development", "stability stud", "clinical trial", "regulatory submission",
    "product development", "r&d", "research and development", "pipeline", "formulation",
    "quality control", "shelf life", "bioavailab", "biocompatib",
]

# Wording that only appears on the site of a company far too large to need a
# small development partner. A high score must never outvote this.
LARGE_SIGNAL_PATTERNS = [
    r"\bglobal(?:ly)? leader\b", r"\bworld leader\b", r"\bleading (?:global|worldwide)\b",
    r"\boffices worldwide\b", r"\bworldwide offices\b", r"\bfortune 500\b",
    r"\b(?:nasdaq|nyse)\b", r"\bbillion\b", r"\bpublicly traded\b",
    r"\b(?:[0-9]{1,3}(?:,[0-9]{3})+|[0-9]{3,})\+?\s+(?:employees|people|staff)\b",
    r"\bover\s+[0-9]{2,}\s+(?:sites|facilities|countries)\b",
]

UNSUB_KW = [
    "unsubscribe", "remove me", "remove my", "opt out", "opt-out", "stop emailing",
    "do not contact", "don't contact me", "dont contact me", "take me off", "stop contacting",
]
NEG_KW = [
    "not interested", "no thanks", "no thank you", "not relevant", "we're all set",
    "we are all set", "no need", "not looking", "already have", "decline", "not the right",
    "no requirement", "not required",
]
LATER_KW = [
    "not at this time", "next quarter", "next year", "later this year", "reach out in",
    "circle back in", "touch base in", "contact me in", "in a few months", "in three months",
]
POS_KW = [
    "interested", "would like", "happy to", "let's talk", "lets talk", "let us talk",
    "schedule", "call", "meeting", "discuss", "available", "book a", "yes", "keen",
    "sounds good", "reach out", "set up", "set-up", "intro", "talk",
]
BOOKED_KW = [
    "confirmed", "accepted", "invitation", "calendar", "see you", "booked", "scheduled for",
]
ACK_KW = [
    "thank you for your email", "thank you for reaching out", "thanks for reaching out",
    "thank you for your interest", "thank you for contacting", "we have received your",
    "we've received your", "has been received", "your message has been", "case number",
    "reference number", "will respond to you", "will get back to you", "respond within",
    "reply within", "forwarded your", "forward your", "have forwarded",
    "will contact you directly", "if they see a potential", "we appreciate your interest",
    "this is an automated", "do not reply to this email", "ticket",
]
STRONG_YES_KW = [
    "let's talk", "lets talk", "would like to", "happy to discuss", "available for a call",
    "schedule a call", "set up a call", "book a call", "interested in discussing",
    "keen to", "would love to",
]
OOO_KW = [
    "out of office", "out of the office", "auto-reply", "automatic reply", "on leave",
    "annual leave", "vacation", "currently away", "maternity", "paternity", "will be back",
    "away from my inbox", "limited access to email",
]


class ConfigError(Exception):
    """config.json / templates.json is unusable."""


class SetupError(Exception):
    """A credential or provider is missing for the requested work."""


# --------------------------------------------------------------------------- #
# Small helpers
# --------------------------------------------------------------------------- #

def log(message: str, level: str = "info") -> None:
    stamp = dt.datetime.now(IST).strftime("%Y-%m-%d %H:%M:%S")
    prefix = {"info": "", "warn": "WARNING ", "error": "ERROR "}.get(level, "")
    print("[%s] %s%s" % (stamp, prefix, message), flush=True)


def today_iso() -> str:
    return dt.datetime.now(IST).date().isoformat()


def now_iso() -> str:
    return dt.datetime.now(IST).replace(microsecond=0).isoformat()


def to_int(value: Any, default: int = 0) -> int:
    try:
        return int(str(value).strip())
    except (TypeError, ValueError):
        return default


def env_true(name: str) -> bool:
    return os.environ.get(name, "").strip().lower() in ("1", "true", "yes", "on")


def load_env_file() -> None:
    """Read outreach/.env into os.environ without overriding real env vars."""
    path = ROOT / ".env"
    if not path.exists():
        return
    try:
        for raw in path.read_text(encoding="utf-8").splitlines():
            line = raw.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            key = key.strip()
            value = value.strip().strip('"').strip("'")
            if key and key not in os.environ:
                os.environ[key] = value
    except OSError as exc:
        log("could not read .env: %s" % exc, "warn")


def load_json(path: Path) -> Dict[str, Any]:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        raise ConfigError("missing file: %s" % path.name)
    except json.JSONDecodeError as exc:
        raise ConfigError("%s is not valid JSON: %s" % (path.name, exc))


def save_json(path: Path, payload: Dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    os.replace(str(tmp), str(path))


def read_csv(path: Path, fields: List[str]) -> List[Dict[str, str]]:
    if not path.exists():
        return []
    rows: List[Dict[str, str]] = []
    with path.open("r", encoding="utf-8", newline="") as handle:
        reader = csv.DictReader(handle)
        for raw in reader:
            row = {field: (raw.get(field) or "").strip() for field in fields}
            if any(row.values()):
                rows.append(row)
    return rows


def write_csv(path: Path, fields: List[str], rows: List[Dict[str, str]]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(path.suffix + ".tmp")
    with tmp.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fields, extrasaction="ignore")
        writer.writeheader()
        for row in rows:
            writer.writerow({field: row.get(field, "") for field in fields})
    os.replace(str(tmp), str(path))


def state_default() -> Dict[str, Any]:
    return {
        "version": 1,
        "last_run": None,
        "last_reply_check": None,
        "sent": {},
        "processed_ids": [],
        "suppression": [],
        "escalations": [],
        "threads": {},
        "runs": [],
    }


def load_state() -> Dict[str, Any]:
    state = state_default()
    if STATE_PATH.exists():
        try:
            stored = json.loads(STATE_PATH.read_text(encoding="utf-8"))
            if isinstance(stored, dict):
                state.update(stored)
        except json.JSONDecodeError:
            log("state.json is not valid JSON; starting from an empty state", "warn")
    for key, value in state_default().items():
        state.setdefault(key, value)
    return state


def is_suppressed(state: Dict[str, Any], email: str) -> bool:
    email = email.lower()
    return any(str(item.get("email", "")).lower() == email for item in state.get("suppression", []))


def suppress(state: Dict[str, Any], email: str, reason: str) -> None:
    email = email.lower()
    if is_suppressed(state, email):
        return
    state.setdefault("suppression", []).append(
        {"email": email, "reason": reason, "at": now_iso()}
    )


def prune_escalations(state: Dict[str, Any], days: int = 30) -> None:
    cutoff = dt.date.today() - dt.timedelta(days=days)
    kept = []
    for item in state.get("escalations", []):
        try:
            if dt.date.fromisoformat(str(item.get("at", ""))[:10]) < cutoff:
                continue
        except ValueError:
            pass
        kept.append(item)
    state["escalations"] = kept


def dismiss_escalation(state: Dict[str, Any], email: str, reason: str) -> None:
    email = email.lower()
    state["escalations"] = [
        item for item in state.get("escalations", [])
        if not (str(item.get("email", "")).lower() == email and item.get("reason") == reason)
    ]


def escalate(state: Dict[str, Any], row: Dict[str, str], subject: str, reason: str) -> None:
    email = row.get("email", "").lower()
    for item in state.setdefault("escalations", []):
        if item.get("email", "").lower() == email and item.get("reason") == reason:
            item["last_seen"] = now_iso()
            return
    state["escalations"].append({
        "email": email,
        "company": row.get("company", ""),
        "subject": subject[:160],
        "reason": reason,
        "at": now_iso(),
    })


# --------------------------------------------------------------------------- #
# Configuration
# --------------------------------------------------------------------------- #

SENDER_ENV = {
    "email": "FROM_EMAIL",
    "name": "FROM_NAME",
    "phone": "FROM_PHONE",
    "reply_to": "REPLY_TO",
    "smtp_host": "SMTP_HOST",
    "smtp_port": "SMTP_PORT",
    "username": "SMTP_USERNAME",
    "password": "SMTP_PASSWORD",
    "imap_host": "IMAP_HOST",
    "imap_port": "IMAP_PORT",
    "imap_username": "IMAP_USERNAME",
    "imap_password": "IMAP_PASSWORD",
    "owner_email": "OWNER_EMAIL",
}


def apply_env(cfg: Dict[str, Any]) -> None:
    sender = cfg.setdefault("sender", {})
    for field, env_name in SENDER_ENV.items():
        value = os.environ.get(env_name, "").strip()
        if value:
            sender[field] = value
    if os.environ.get("SEARCH_PROVIDER", "").strip():
        cfg.setdefault("discovery", {})["provider"] = os.environ["SEARCH_PROVIDER"].strip()
    if os.environ.get("BOOKING_URL", "").strip():
        cfg.setdefault("booking", {})["url"] = os.environ["BOOKING_URL"].strip()
    if os.environ.get("PROSPECT_QUERY", "").strip():
        cfg.setdefault("discovery", {})["queries"] = [os.environ["PROSPECT_QUERY"].strip()]
    if env_true("SENDING_DISABLED"):
        cfg.setdefault("sending", {})["enabled"] = False
    discovery = cfg.setdefault("discovery", {})
    key = os.environ.get("SEARCH_API_KEY", "").strip() or discovery.get("api_key", "")
    cfg["_search_key"] = key
    key_env = discovery.get("api_key_env")
    if not key and key_env:
        cfg["_search_key"] = os.environ.get(key_env, "").strip()


def load_config() -> Dict[str, Any]:
    if not CONFIG_PATH.exists():
        raise ConfigError("missing config.json")
    cfg = load_json(CONFIG_PATH)
    for section in ("company", "sender", "targeting", "discovery", "sending", "booking"):
        if section not in cfg:
            raise ConfigError("config.json is missing the '%s' section" % section)
    apply_env(cfg)
    email = str(cfg["sender"].get("email", "")).strip()
    if not re.match(r"^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$", email):
        raise ConfigError("sender.email '%s' is not a valid email address" % email)
    if to_int(cfg["sending"].get("daily_limit"), 0) <= 0:
        raise ConfigError("sending.daily_limit must be at least 1")
    return cfg


def load_templates() -> Dict[str, Any]:
    tpl = load_json(TEMPLATES_PATH)
    sequences = tpl.get("sequences")
    if not isinstance(sequences, dict) or not sequences:
        raise ConfigError("templates.json needs a 'sequences' object")
    for name in ("initial", "followup_1", "followup_2", "booking"):
        block = sequences.get(name)
        if not block or not block.get("variants"):
            raise ConfigError("templates.json is missing sequence '%s'" % name)
    if not tpl.get("signature", {}).get("text"):
        raise ConfigError("templates.json needs signature.text")
    return tpl


def is_gmail(address: str) -> bool:
    return address.lower().endswith(("@gmail.com", "@googlemail.com"))


def smtp_settings(cfg: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    sender = cfg["sender"]
    address = str(sender.get("email", "")).strip()
    host = str(sender.get("smtp_host", "")).strip()
    if not host and is_gmail(address):
        host = "smtp.gmail.com"
    port = to_int(sender.get("smtp_port"), 0)
    if not port:
        port = 465 if host == "smtp.gmail.com" else 587
    username = str(sender.get("username", "")).strip() or address
    password = str(sender.get("password", "")).strip()
    if not (host and username and password and address):
        return None
    return {
        "host": host,
        "port": port,
        "username": username,
        "password": password,
        "from_email": address,
        "from_name": str(sender.get("name") or cfg["company"].get("name") or ""),
        "reply_to": str(sender.get("reply_to") or address),
    }


def imap_settings(cfg: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    sender = cfg["sender"]
    address = str(sender.get("email", "")).strip()
    host = str(sender.get("imap_host", "")).strip()
    if not host and is_gmail(address):
        host = "imap.gmail.com"
    username = str(sender.get("imap_username", "")).strip() or str(sender.get("username", "")).strip() or address
    password = str(sender.get("imap_password", "")).strip() or str(sender.get("password", "")).strip()
    port = to_int(sender.get("imap_port"), 993)
    if not (host and username and password):
        return None
    return {"host": host, "port": port or 993, "username": username, "password": password}


def within_send_window(cfg: Dict[str, Any]) -> bool:
    window = cfg.get("agent", {}).get("send_window", {})
    days = window.get("days") or ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
    now = dt.datetime.now(IST)
    if now.strftime("%a") not in days:
        return False
    start = str(window.get("start") or "00:00")
    end = str(window.get("end") or "23:59")
    current = now.strftime("%H:%M")
    return start <= current <= end


def booking_url(cfg: Dict[str, Any]) -> str:
    return str(cfg.get("booking", {}).get("url", "")).strip()


# --------------------------------------------------------------------------- #
# Research + scoring
# --------------------------------------------------------------------------- #

def domain_of(url: str) -> str:
    try:
        netloc = urllib.parse.urlparse(url).netloc.lower()
    except ValueError:
        return ""
    netloc = netloc.split("@")[-1].split(":")[0]
    if netloc.startswith("www."):
        netloc = netloc[4:]
    return netloc.strip(".")


def is_freemail(domain: str) -> bool:
    return domain.lower() in FREEMAIL


def http_get(url: str, timeout: int = 20, deadline: Optional[float] = None) -> Tuple[str, str]:
    """Fetch a page, but never let a server that trickles bytes hold us forever.

    ``timeout`` bounds a single socket read; ``deadline`` (an absolute
    ``time.time()`` value) bounds the whole download.
    """
    req = urllib.request.Request(url, headers={
        "User-Agent": UA,
        "Accept": "text/html,application/xhtml+xml",
        "Accept-Language": "en",
    })
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        chunks: List[bytes] = []
        total = 0
        started = time.time()
        while total < 900000:
            if deadline is not None and time.time() > deadline:
                break
            if time.time() - started > timeout * 2:
                break
            chunk = resp.read(65536)
            if not chunk:
                break
            chunks.append(chunk)
            total += len(chunk)
        raw = b"".join(chunks)
        content_type = resp.headers.get("Content-Type", "")
    return raw.decode("utf-8", "replace"), content_type


def http_json(url: str, payload: Optional[Dict[str, Any]] = None,
              headers: Optional[Dict[str, str]] = None, timeout: int = 25) -> Dict[str, Any]:
    data = None
    request_headers = {"Accept": "application/json", "User-Agent": UA}
    if headers:
        request_headers.update(headers)
    method = "GET"
    if payload is not None:
        data = json.dumps(payload).encode("utf-8")
        request_headers["Content-Type"] = "application/json"
        method = "POST"
    req = urllib.request.Request(url, data=data, headers=request_headers, method=method)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8", "replace"))


def ddg_href(href: str) -> str:
    """DuckDuckGo wraps results in /l/?uddg=<encoded target>."""
    href = html.unescape(href).strip()
    if "uddg=" in href:
        target = href.split("uddg=", 1)[1].split("&", 1)[0]
        return urllib.parse.unquote(target)
    if href.startswith("//"):
        return "https:" + href
    return href


def ddg_search(query: str, count: int, timeout: int) -> List[Dict[str, str]]:
    """Keyless web search: DuckDuckGo's HTML endpoint, then its lite endpoint."""
    payload = urllib.parse.urlencode({"q": query, "kl": "wt-wt"}).encode("utf-8")
    headers = {
        "User-Agent": UA,
        "Content-Type": "application/x-www-form-urlencoded",
        "Accept": "text/html,application/xhtml+xml",
        "Accept-Language": "en",
    }
    attempts = [
        ("https://html.duckduckgo.com/html/",
         r'(?is)<a[^>]+class="[^"]*result__a[^"]*"[^>]*href="([^"]+)"[^>]*>(.*?)</a>',
         r'(?is)<a[^>]+class="[^"]*result__snippet[^"]*"[^>]*>(.*?)</a>'),
        ("https://lite.duckduckgo.com/lite/",
         r'(?is)<a[^>]+class="[^"]*result-link[^"]*"[^>]*href="([^"]+)"[^>]*>(.*?)</a>',
         r'(?is)<td[^>]+class="[^"]*result-snippet[^"]*"[^>]*>(.*?)</td>'),
    ]
    last_error = ""
    for url, link_pattern, snippet_pattern in attempts:
        try:
            request = urllib.request.Request(url, data=payload, headers=headers, method="POST")
            with urllib.request.urlopen(request, timeout=timeout) as response:
                raw = response.read(1500000).decode("utf-8", "replace")
        except Exception as exc:
            last_error = str(exc)
            continue
        links = re.findall(link_pattern, raw)
        if not links:
            last_error = "no results parsed from %s" % url
            continue
        snippets = [page_text(item) for item in re.findall(snippet_pattern, raw)]
        results: List[Dict[str, str]] = []
        for index, (href, title_html) in enumerate(links[:count]):
            target = ddg_href(href)
            if not target.startswith("http"):
                continue
            results.append({
                "title": page_text(title_html),
                "url": target,
                "snippet": snippets[index] if index < len(snippets) else "",
            })
        if results:
            return results
        last_error = "no parsable result urls from %s" % url
    raise RuntimeError("duckduckgo search failed: %s" % (last_error or "unknown error"))


def page_text(raw_html: str) -> str:
    body = re.sub(r"(?is)<(script|style|noscript|svg)[^>]*>.*?</\1>", " ", raw_html)
    body = re.sub(r"(?s)<!--.*?-->", " ", body)
    body = re.sub(r"(?s)<[^>]+>", " ", body)
    text = html.unescape(body)
    return re.sub(r"\s+", " ", text).strip()


def meta_content(raw_html: str, name: str) -> str:
    patterns = [
        r'(?is)<meta[^>]+(?:name|property)=["\']%s["\'][^>]*content=["\']([^"\']*)["\']' % re.escape(name),
        r'(?is)<meta[^>]+content=["\']([^"\']*)["\'][^>]*(?:name|property)=["\']%s["\']' % re.escape(name),
    ]
    for pattern in patterns:
        match = re.search(pattern, raw_html)
        if match:
            value = html.unescape(match.group(1)).strip()
            if value:
                return value
    return ""


def page_title(raw_html: str) -> str:
    match = re.search(r"(?is)<title[^>]*>(.*?)</title>", raw_html)
    if not match:
        return ""
    return html.unescape(re.sub(r"\s+", " ", match.group(1))).strip()


EMAIL_RE = re.compile(r"[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}")
OBFUSCATED_RE = re.compile(
    r"([A-Za-z0-9._%+\-]+)\s*(?:\[at\]|\(at\)|\{at\})\s*([A-Za-z0-9.\-]+\.[A-Za-z]{2,})",
    re.IGNORECASE,
)


def extract_emails(raw_html: str, text: str) -> List[str]:
    found: List[str] = []
    for blob in (raw_html, text):
        found.extend(EMAIL_RE.findall(blob))
    for local, domain in OBFUSCATED_RE.findall(raw_html + " " + text):
        found.append("%s@%s" % (local, domain))
    cleaned: List[str] = []
    for email in found:
        email = email.strip().strip(".,;:()<>[]'\"").lower()
        if email.count("@") != 1:
            continue
        local, domain = email.split("@")
        if not local or not domain or "." not in domain:
            continue
        if re.search(r"\.(png|jpe?g|gif|svg|webp|css|js|ico|woff2?)$", domain, re.I):
            continue
        if any(token in email for token in ("sentry", "wixpress", "example.", "domain.com",
                                            "email.com", "yourdomain", "u003")):
            continue
        local_key = re.split(r"[+._-]", local)[0]
        if local_key in BLOCKED_LOCALPARTS:
            continue
        if email not in cleaned:
            cleaned.append(email)
    return cleaned


def same_site(email: str, domain: str) -> bool:
    email_domain = email.split("@")[-1]
    if email_domain == domain or email_domain.endswith("." + domain) or domain.endswith("." + email_domain):
        return True
    # Small labs run rdlaboratories.us and take mail at rdlaboratories.com: the
    # same business on two TLDs is still their inbox, not a third party's.
    if is_freemail(email_domain):
        return False
    site_label = bare_domain(domain).split(".")[0]
    mail_label = bare_domain(email_domain).split(".")[0]
    return bool(site_label) and len(site_label) >= 4 and site_label == mail_label


def pick_email(emails: List[str], domain: str) -> str:
    ranked: List[Tuple[int, int, str]] = []
    for email in emails:
        if not same_site(email, domain) or is_freemail(email.split("@")[-1]):
            continue
        local = email.split("@")[0]
        key = re.split(r"[+._-]", local)[0]
        if key in BUSINESS_PREFIXES:
            rank = BUSINESS_PREFIXES.index(key)
        elif re.fullmatch(r"[a-z]+", local) and 2 < len(local) < 20:
            rank = 40
        else:
            rank = 30
        ranked.append((rank, len(email), email))
    if not ranked:
        return ""
    ranked.sort()
    return ranked[0][2]


BRAND_SPLIT_RE = re.compile(r"\s*[|\u2013\u2014:]\s*|\s+-\s+")
BRAND_JUNK = {"home", "homepage", "welcome", "index", "official site", "official website"}


def brand_segment(value: str) -> str:
    """First meaningful part of a site name: 'Lambda - Global CRO' -> 'Lambda'."""
    parts = [p.strip() for p in BRAND_SPLIT_RE.split(re.sub(r"\s+", " ", value or "").strip()) if p.strip()]
    for part in parts:
        if part.lower() in BRAND_JUNK or len(part) < 2:
            continue
        return part[:80]
    return (parts[0] if parts else "")[:80]


def guess_company_name(title: str, site_name: str, domain: str) -> str:
    if site_name:
        name = brand_segment(site_name)
        if name:
            return name
    label = domain.split(".")[0].replace("-", " ").replace("_", " ").strip()
    guess = label.title()
    if title:
        first = re.split(r"\s*[|\u2013\u2014:]\s*|\s+-\s+", title)[0].strip()
        words = first.split()
        if (2 <= len(first) <= 60 and 1 < len(words) <= 4
                and not re.search(r"(?i)\b(best|leading|top|home|welcome|official)\b", first)):
            guess = first
    return guess[:80]


def keyword_hits(lowered: str, keyword: str) -> int:
    """Count keyword occurrences. Short keywords must match whole words, so
    'cro' does not match inside 'micronutrients' or 'microsite'."""
    kw = str(keyword).strip().lower()
    if not kw:
        return 0
    if len(kw) <= 4:
        return len(re.findall(r"(?<![a-z0-9])" + re.escape(kw) + r"(?![a-z0-9])", lowered))
    return lowered.count(kw)


def detect_industry(profiles: Dict[str, Dict[str, Any]], text: str) -> Tuple[str, int]:
    lowered = text.lower()
    best_key, best_hits = "other", 0
    for key, profile in profiles.items():
        hits = 0
        for keyword in profile.get("keywords", []):
            hits += keyword_hits(lowered, str(keyword))
        if hits > best_hits:
            best_key, best_hits = key, hits
    return best_key, best_hits


def detect_country(text: str, domain: str, preferred: List[str]) -> str:
    lowered = text.lower()
    for country in preferred:
        if country.lower() in lowered:
            return country
    for country in TLD_COUNTRY.values():
        if country.lower() in lowered:
            return country
    tld = domain.split(".")[-1].lower()
    return TLD_COUNTRY.get(tld, "")


def score_prospect(cfg: Dict[str, Any], industry: str, country: str,
                   email: str, text: str, description: str) -> int:
    targeting = cfg["targeting"]
    preferred = [str(item) for item in targeting.get("preferred_countries", [])]
    lowered = text.lower()
    score = 10
    if industry and industry != "other":
        score += 25
    # Weight the industries the owner actually wants: small pharma first.
    weights = targeting.get("industry_weights") or {}
    score += to_int(weights.get(industry), 0)
    size_signals = [str(signal) for signal in targeting.get("size_signals") or []
                    if str(signal).strip()]
    if self_described_hits(text, size_signals):
        score += to_int(targeting.get("size_bonus"), 0)
    if email:
        local = email.split("@")[0].lower()
        key = re.split(r"[+._-]", local)[0]
        score += 15 if key in BUSINESS_PREFIXES else 8
    if any(signal in lowered for signal in INTENT_SIGNALS):
        score += 15
    if country and country in preferred:
        score += 10
    if len(text) > 400:
        score += 10
    if len(description) > 40:
        score += 5
    if any(bad in lowered for bad in ("domain is for sale", "buy this domain", "parked domain",
                                      "this domain may be for sale")):
        score -= 40
    return max(0, min(100, score))


def research_domain(cfg: Dict[str, Any], domain: str) -> Dict[str, Any]:
    """Fetch a company's public pages and return what the agent can learn from them."""
    discovery = cfg["discovery"]
    timeout = to_int(discovery.get("request_timeout"), 15)
    suffixes = discovery.get("fetch_pages") or ["", "/contact", "/contact-us", "/about"]
    delay = float(discovery.get("delay_seconds", 1.0) or 1.0)
    result: Dict[str, Any] = {
        "domain": domain, "title": "", "description": "", "site_name": "", "emails": [],
        "text": "", "pages": 0, "error": "",
    }
    texts: List[str] = []
    raw_blobs: List[str] = []
    successful = 0
    # One slow site must not eat the enrichment budget for every other one.
    domain_deadline = time.time() + max(15, timeout * 2)
    for suffix in suffixes:
        if time.time() > domain_deadline:
            break
        url = "https://" + domain + str(suffix)
        try:
            raw, content_type = http_get(url, timeout=timeout, deadline=domain_deadline)
        except Exception:
            continue
        if "html" not in content_type.lower() and "text" not in content_type.lower():
            continue
        successful += 1
        result["pages"] = successful
        raw_blobs.append(raw)
        texts.append(page_text(raw))
        if not result["title"]:
            result["title"] = page_title(raw)
        if not result["description"]:
            result["description"] = meta_content(raw, "og:description") or meta_content(raw, "description")
        if not result["site_name"]:
            result["site_name"] = meta_content(raw, "og:site_name")
        # Labs often hide the inbox on a later page (/about, /team, /imprint),
        # so keep going until one turns up, but never spend the whole run here.
        if successful >= 3 and extract_emails(raw, texts[-1]):
            break
        if successful >= 5:
            break
        if delay and time.time() + delay < domain_deadline:
            time.sleep(delay)
    if not successful:
        result["error"] = "site unreachable"
        return result
    result["text"] = " ".join(texts)[:40000]
    all_emails: List[str] = []
    for blob in raw_blobs:
        for email in extract_emails(blob, page_text(blob)):
            if email not in all_emails:
                all_emails.append(email)
    result["emails"] = all_emails
    return result


def bare_domain(value: str) -> str:
    """Lower-case host without a leading www., used for exclusion checks."""
    domain = str(value or "").strip().lower()
    return domain[4:] if domain.startswith("www.") else domain


def is_role_inbox(email: str, words: List[str]) -> bool:
    """Press, investor and careers desks never pass a vendor note to a buyer."""
    local = str(email or "").split("@")[0].lower()
    if local in ("ir", "pr", "media", "press", "news"):
        return True
    return any(word in local for word in words if word)


def looks_large(notes: str, signals: List[str]) -> bool:
    """A giant describes itself in global terms; a small unit does not."""
    text = " ".join(str(notes or "").lower().split())
    return any(signal in text for signal in signals if signal)


def self_described_hits(text: str, signals: List[str]) -> List[str]:
    """Size words only count when the company uses them about itself.

    A giant CRO writes "services for startups" and a lead-gen vendor writes
    "small business leads"; neither is a small unit. Requiring the word to sit
    inside a first-person phrase ("we are a small team", "our boutique lab")
    keeps those out of the qualified queue.
    """
    flat = " ".join(text.lower().split())
    hits: List[str] = []
    for signal in signals:
        needle = str(signal).lower().strip()
        if not needle:
            continue
        pattern = (r"\b(?:we(?:'re| are)|our)\s+(?:an?\s+)?(?:[\w-]+\s+){0,3}"
                   + re.escape(needle) + r"\b")
        if re.search(pattern, flat):
            hits.append(str(signal))
    return hits


def detect_demand_niche(targeting: Dict[str, Any], text: str) -> Tuple[str, str, int]:
    """Name the thin-supply testing niche a company's own site points at.

    Some testing work is short of capacity and rising on regulation:
    extractables and leachables, nitrosamine methods, ICH Q3D elemental
    impurities, container closure integrity, biocompatibility and PFAS. A
    prospect whose site names that work is a better use of a daily slot than
    another generalist, so the niche is read once here and both the score and
    the email's need line follow it.
    """
    flat = " ".join(str(text or "").lower().split())
    if not flat:
        return "", "", 0
    best: Tuple[str, str, int] = ("", "", 0)
    for niche in targeting.get("demand_niches") or []:
        if not isinstance(niche, dict):
            continue
        signals = [str(signal).lower().strip() for signal in niche.get("signals") or []
                   if str(signal).strip()]
        if not signals or not any(signal in flat for signal in signals):
            continue
        weight = to_int(niche.get("weight"), 0)
        if weight > best[2]:
            name = str(niche.get("name") or "").strip()
            best = (name, str(niche.get("phrase") or name).strip(), weight)
    return best


def build_profile(cfg: Dict[str, Any], info: Dict[str, Any], source: str) -> Dict[str, Any]:
    profiles = cfg["targeting"].get("industry_profiles", {})
    text = info.get("text", "")
    industry, _ = detect_industry(profiles, " ".join([
        info.get("title", ""), info.get("description", ""), text,
    ]))
    email = pick_email(info.get("emails", []), info.get("domain", ""))
    country = detect_country(text, info.get("domain", ""),
                             [str(c) for c in cfg["targeting"].get("preferred_countries", [])])
    score = score_prospect(cfg, industry, country, email, text, info.get("description", ""))
    niche_name, niche_phrase, niche_weight = detect_demand_niche(cfg["targeting"], " ".join([
        info.get("title", ""), info.get("description", ""), text,
    ]))
    if niche_weight:
        # Demand-led work with thin supply is worth more than another
        # generalist site, so the niche lifts the row into the daily cap.
        score = min(100, score + niche_weight)
    company = guess_company_name(info.get("title", ""), info.get("site_name", ""),
                                 info.get("domain", ""))
    signals = [signal for signal in INTENT_SIGNALS if signal in text.lower()][:6]
    size_hits = self_described_hits(text, [str(s) for s in cfg["targeting"].get("size_signals") or []])[:3]
    flat = " ".join(text.lower().split())
    big_hits = [match.group(0) for pattern in LARGE_SIGNAL_PATTERNS
                for match in re.finditer(pattern, flat)][:2]
    notes_parts = []
    if big_hits:
        notes_parts.append("big: " + ", ".join(big_hits))
    if size_hits:
        notes_parts.append("size: " + ", ".join(str(s) for s in size_hits))
    record = trial_record(source)
    if record:
        # The registry record is why this row exists, so it travels with the
        # contact and the intro can name the study.
        notes_parts.append("trial: %s %s (%s, %s)" % (
            record.get("phase") or "study", record.get("condition", ""),
            record.get("status", ""), record.get("nct", "")))
    if niche_phrase:
        notes_parts.append("niche: " + niche_phrase)
    if info.get("description"):
        notes_parts.append("about: " + re.sub(r"\s+", " ", info["description"])[:180])
    if signals:
        notes_parts.append("signals: " + ", ".join(signals))
    if info.get("pages"):
        notes_parts.append("pages checked: %d" % info["pages"])
    return {
        "company": company,
        "industry": industry,
        "country": country,
        "email": email,
        "score": score,
        "notes": " | ".join(notes_parts)[:400],
        "source": source,
    }


# --------------------------------------------------------------------------- #
# Discovery
# --------------------------------------------------------------------------- #

def search_status(cfg: Dict[str, Any]) -> str:
    provider = str(cfg["discovery"].get("provider", "")).strip().lower()
    if provider in ("duckduckgo", "ddg", "free"):
        return "duckduckgo (keyless)"
    if cfg.get("_search_key"):
        return "%s (API key configured)" % provider
    return "no search API key"


def search_web(cfg: Dict[str, Any], query: str) -> List[Dict[str, str]]:
    discovery = cfg["discovery"]
    provider = str(discovery.get("provider", "")).strip().lower()
    key = str(cfg.get("_search_key", "")).strip()
    count = to_int(discovery.get("results_per_query"), 10)
    if provider in ("", "none"):
        raise SetupError("no search provider configured (discovery.provider)")
    if provider in ("duckduckgo", "ddg", "free"):
        timeout = max(10, to_int(discovery.get("request_timeout"), 15))
        return ddg_search(query, count, timeout)
    if not key:
        raise SetupError("search API key missing: set SEARCH_API_KEY (see README)")
    results: List[Dict[str, str]] = []
    if provider == "serper":
        data = http_json("https://google.serper.dev/search", {"q": query, "num": count},
                         headers={"X-API-KEY": key})
        for item in data.get("organic", []):
            results.append({"title": item.get("title", ""), "url": item.get("link", ""),
                            "snippet": item.get("snippet", "")})
    elif provider == "brave":
        url = "https://api.search.brave.com/res/v1/web/search?%s" % urllib.parse.urlencode(
            {"q": query, "count": count})
        data = http_json(url, headers={"X-Subscription-Token": key})
        for item in data.get("web", {}).get("results", []):
            results.append({"title": item.get("title", ""), "url": item.get("url", ""),
                            "snippet": item.get("description", "")})
    elif provider == "tavily":
        data = http_json("https://api.tavily.com/search", {
            "api_key": key, "query": query, "max_results": count, "search_depth": "basic",
        })
        for item in data.get("results", []):
            results.append({"title": item.get("title", ""), "url": item.get("url", ""),
                            "snippet": item.get("content", "")[:300]})
    else:
        raise SetupError(
            "unknown search provider '%s' (use duckduckgo, serper, brave or tavily)" % provider)
    return results


def add_need(needs: List[Dict[str, str]], domain: str, company: str, source: str,
             reason: str, action: str) -> None:
    needs.append({
        "company": company,
        "domain": domain,
        "website": "https://" + domain,
        "industry": "",
        "country": "",
        "source": source,
        "discovered_at": today_iso(),
        "reason": reason,
        "suggested_action": action,
    })


CLINICALTRIALS_API = "https://clinicaltrials.gov/api/v2/studies"
# A registry hit for a directory or a namesake is not the sponsor's own site,
# and mailing one wastes a daily slot.
TRIAL_DIRECTORIES = {
    "clinicaltrials.gov", "linkedin.com", "crunchbase.com", "zoominfo.com",
    "bloomberg.com", "wikipedia.org", "pitchbook.com", "owler.com",
    "glassdoor.com", "facebook.com", "x.com", "twitter.com", "youtube.com",
    "biospace.com", "prnewswire.com", "businesswire.com", "globenewswire.com",
    "sec.gov", "apollo.io", "rocketreach.co", "dnb.com", "indeed.com",
}
SPONSOR_LEGAL_WORDS = {"co", "ltd", "limited", "inc", "llc", "plc", "ag", "sa", "as",
                       "gmbh", "bv", "nv", "oy", "srl", "spa", "corp", "corporation",
                       "company", "holdings", "group", "the", "of", "and", "pvt"}
SPONSOR_GENERIC_WORDS = SPONSOR_LEGAL_WORDS | {
    "biotech", "biopharma", "biopharmaceutical", "biopharmaceuticals", "pharmaceutical",
    "pharmaceuticals", "pharma", "therapeutics", "medical", "sciences", "science",
    "labs", "laboratories", "laboratory", "healthcare", "biosciences", "biologics",
    "research", "clinical",
}
# A namesake domain (an energy or food company with the same first word) passes
# a name check but never mentions the clinic, so the guess needs both.
LIFE_SCIENCE_HINTS = ("pharma", "therapeu", "biotech", "biopharma", "clinic", "medical",
                      "drug", "patient", "laborator", "bioscience", "life science",
                      "medicine", "diagnos", "device", "trial", "study")


def trial_phase_label(raw: Any) -> str:
    text = re.sub(r"[^A-Z0-9]", "", str(raw or "").upper())
    match = re.match(r"^(EARLY)?PHASE(\d+)$", text)
    if not match:
        return ""
    return ("Early Phase %s" if match.group(1) else "Phase %s") % match.group(2)


def trial_condition_label(values: Any) -> str:
    """Keep the condition to something a stranger can read in one breath."""
    if not isinstance(values, list) or not values:
        return ""
    text = re.sub(r"\s+", " ", str(values[0]))
    text = re.sub(r"\s*\([^)]*\)", "", text).strip(" .,;")
    words = text.split()
    if len(words) > 6:
        text = " ".join(words[:6])
    return text[:60]


def trial_record(source: str) -> Dict[str, str]:
    """Read back the trial a prospect was found through.

    The registry pass packs the study into the contact's ``source`` field
    (``clinicaltrials: NCT... | Phase 2 | condition | Recruiting``) so the email
    can name it without a second CSV schema.
    """
    text = str(source or "").strip()
    if not text.lower().startswith("clinicaltrials") or ":" not in text:
        return {}
    pieces = [re.sub(r"\s+", " ", piece).strip()
              for piece in text.split(":", 1)[1].split("|")]
    record = dict(zip(("nct", "phase", "condition", "status"), pieces[:4]))
    return record if record.get("condition") else {}


def trial_line_from(record: Dict[str, str]) -> str:
    phase = record.get("phase", "")
    condition = record.get("condition", "")
    if phase and condition:
        return "your %s study in %s" % (phase, condition)
    if condition:
        return "the study in %s" % condition
    return ""


def trial_summary_from(record: Dict[str, str]) -> str:
    phase = record.get("phase", "")
    condition = record.get("condition", "")
    return ("%s in %s" % (phase, condition)) if phase and condition else condition


def clinicaltrial_studies(cfg: Dict[str, Any], condition: str) -> List[Dict[str, Any]]:
    """One page of industry-sponsored studies for a condition, no key needed."""
    trials = cfg["discovery"].get("clinicaltrials") or {}
    statuses = [str(item).upper() for item in trials.get("statuses") or ["RECRUITING"]
                if str(item).strip()]
    params = {
        "query.cond": condition,
        "filter.overallStatus": ",".join(statuses),
        "filter.advanced": "AREA[LeadSponsorClass]INDUSTRY",
        "pageSize": str(max(10, min(200, to_int(trials.get("page_size"), 100)))),
        "fields": "NCTId,LeadSponsorName,LeadSponsorClass,Phase,OverallStatus,Condition",
    }
    url = CLINICALTRIALS_API + "?" + urllib.parse.urlencode(params)
    return list(http_json(url, timeout=30).get("studies") or [])


def sponsor_guess_domain(name: str) -> str:
    """Fallback when the search engine blocks us: build the domain from the name.

    "SpinaFX Medical Inc" is spinafx.com, not spinafxmedical.com, so the legal
    and generic industry words come off before the guesses are made, and the
    first word alone is tried before longer joins.
    """
    base = re.sub(r"\(.*?\)", " ", name.lower())
    words = [word for word in re.split(r"[^a-z0-9]+", base) if word]
    core = [word for word in words if word not in SPONSOR_GENERIC_WORDS]
    stems: List[str] = []
    for part in (core[:1], core[:2], core, words[:1], words[:2]):
        stem = "".join(part)[:40]
        if len(stem) >= 4 and stem not in stems:
            stems.append(stem)
    # The whole name has to be on the page, not just its first word: "Lantern
    # Pharma Inc" resolves to lantern.com otherwise, and an unrelated company
    # would get the email.
    token = re.sub(r"[^a-z0-9]", "", "".join(core) or "".join(words))[:24]
    attempts: List[Tuple[str, str]] = []
    for stem in stems[:2]:
        attempts.append((stem, "com"))
    if stems:
        attempts.append((stems[0], "cn"))
    for stem, tld in attempts:
        domain = "%s.%s" % (stem, tld)
        try:
            raw, _ = http_get("https://" + domain, timeout=5)
        except Exception:
            continue
        text = page_text(raw).lower()
        flat = re.sub(r"[^a-z0-9]", "", text)
        if (len(flat) > 200 and token and token in flat
                and any(hint in text for hint in LIFE_SCIENCE_HINTS)):
            return domain
    return ""


def sponsor_site(cfg: Dict[str, Any], name: str, blocked: set) -> str:
    """The registry names the sponsor but never its website; find the real one."""
    domain = ""
    try:
        results = search_web(cfg, '"%s" official site' % name)
    except Exception as exc:
        log("clinicaltrials: search unavailable for %s (%s)" % (name, exc))
        results = []
    compact = re.sub(r"[^a-z0-9]", "", name.lower())
    for item in results:
        found = domain_of(item.get("url", ""))
        if not found or is_freemail(found):
            continue
        base = bare_domain(found)
        if base in blocked or base in TRIAL_DIRECTORIES:
            continue
        label = base.split(".")[0]
        # Only a domain carrying the sponsor's own name is safe to mail.
        if len(label) < 4 or label not in compact:
            continue
        domain = found
        break
    if not domain:
        domain = sponsor_guess_domain(name)
    if not domain or bare_domain(domain) in blocked:
        return ""
    return domain


def discover_clinicaltrials(cfg: Dict[str, Any], contacts: List[Dict[str, str]],
                            needs: List[Dict[str, str]], stats: Dict[str, Any],
                            state: Optional[Dict[str, Any]] = None) -> None:
    """Find companies whose pipeline is visible on ClinicalTrials.gov.

    A sponsor paying for a study today still has to run the preclinical and
    analytical work behind its next candidate, and a small sponsor has no spare
    bench for it. That is the approach: the registry supplies a verified
    pipeline record instead of a claim on a homepage, and the intro names the
    study. Large pipelines are skipped, and so are the owner's exclusions.
    """
    trials = cfg["discovery"].get("clinicaltrials") or {}
    if not trials.get("enabled"):
        return
    conditions = [str(item).strip() for item in trials.get("conditions") or []
                  if str(item).strip()]
    if not conditions:
        stats["warnings"].append("clinicaltrials is on but no conditions are configured")
        return
    per_run = max(1, to_int(trials.get("conditions_per_run"), 4))
    # Rotate through the condition list the same way discovery rotates its
    # queries, so Monday's run does not re-read Sunday's page.
    saved = to_int(state.get("trial_offset"), 0) if state else 0
    start = saved % len(conditions)
    chosen = [conditions[(start + offset) % len(conditions)]
              for offset in range(min(per_run, len(conditions)))]
    if state is not None:
        state["trial_offset"] = (start + len(chosen)) % len(conditions)

    known_domains = {row["domain"].lower() for row in contacts if row.get("domain")}
    known_domains |= {row["domain"].lower() for row in needs if row.get("domain")}
    known_names = {re.sub(r"[^a-z0-9]", "", str(row.get("company", "")).lower())
                   for row in contacts + needs if row.get("company")}
    blocked = set(DEFAULT_BLOCKED)
    blocked |= {str(d).lower().strip() for d in cfg["discovery"].get("blocked_domains") or []}
    blocked |= {str(d).lower().strip() for d in cfg["targeting"].get("exclude_domains") or []}
    giant_words = [str(word).lower() for word in trials.get("skip_sponsor_words") or []
                   if str(word).strip()]
    max_studies = max(1, to_int(trials.get("max_trials_per_sponsor"), 6))

    sponsors: Dict[str, Dict[str, Any]] = {}
    for condition in chosen:
        try:
            studies = clinicaltrial_studies(cfg, condition)
        except SetupError:
            raise
        except Exception as exc:
            stats["errors"].append("clinicaltrials '%s': %s" % (condition, exc))
            continue
        for study in studies:
            protocol = study.get("protocolSection") or {}
            sponsor = (protocol.get("sponsorCollaboratorsModule") or {}).get("leadSponsor") or {}
            name = re.sub(r"\s+", " ", str(sponsor.get("name") or "")).strip(" .,")
            if not name or str(sponsor.get("class") or "").upper() != "INDUSTRY":
                continue
            key = re.sub(r"[^a-z0-9]", "", name.lower())
            entry = sponsors.setdefault(key, {"name": name, "count": 0})
            entry["count"] += 1
            if entry.get("nct"):
                continue
            phases = (protocol.get("designModule") or {}).get("phases") or []
            record = {
                "nct": str((protocol.get("identificationModule") or {}).get("nctId") or ""),
                "phase": trial_phase_label(phases[0] if phases else ""),
                "condition": trial_condition_label(
                    (protocol.get("conditionsModule") or {}).get("conditions")),
                "status": (str((protocol.get("statusModule") or {}).get("overallStatus")
                               or "").replace("_", " ").title()),
            }
            if record["condition"]:
                entry.update(record)
        log("clinicaltrials: %d sponsor(s) seen in %s" % (len(sponsors), condition[:40]))

    max_sponsors = max(0, to_int(trials.get("max_sponsors_per_run"), 3))
    # One lookup per sponsor is the only web search this pass needs, and the
    # free engine blocks a burst of them: pace the lookups and stop early
    # rather than spending the run on 403s.
    max_lookups = max(4, max_sponsors * 3)
    pace = max(1.5, float(cfg["discovery"].get("delay_seconds", 1.5) or 1.5))
    picked = 0
    attempts = 0
    misses = 0
    for key, entry in sorted(sponsors.items(), key=lambda item: item[1].get("count", 0)):
        if picked >= max_sponsors or attempts >= max_lookups or misses >= 3:
            break
        name = str(entry.get("name") or "")
        if not entry.get("nct") or to_int(entry.get("count"), 0) > max_studies:
            # A company running a dozen studies has its own labs; the single
            # study sponsor is the one short of a bench.
            continue
        if key in known_names or any(word in name.lower() for word in giant_words):
            continue
        if attempts:
            time.sleep(pace)
        attempts += 1
        domain = sponsor_site(cfg, name, blocked)
        if not domain or domain in known_domains:
            misses += 1
            continue
        misses = 0
        source = "clinicaltrials: %s | %s | %s | %s" % (
            entry.get("nct", ""), entry.get("phase", ""),
            entry.get("condition", ""), entry.get("status", ""))
        add_need(needs, domain, name, source,
                 "sponsor of %s" % entry.get("nct", ""),
                 "Find the clinical operations or R&D inbox, then qualify")
        known_domains.add(domain)
        known_names.add(key)
        stats["discovered"] += 1
        picked += 1
        log("clinicaltrials: %s -> %s (%s, %s)" % (
            name, domain, entry.get("phase") or "study", entry.get("condition")))
    if picked:
        stats["warnings"].append(
            "%d trial sponsor(s) queued from ClinicalTrials.gov" % picked)


def discover(cfg: Dict[str, Any], contacts: List[Dict[str, str]],
             needs: List[Dict[str, str]], stats: Dict[str, Any],
             state: Optional[Dict[str, Any]] = None) -> None:
    discovery = cfg["discovery"]
    # A registry record is harder evidence than a homepage claim, so the trial
    # pass runs first and its sponsors sit at the front of the queue.
    discover_clinicaltrials(cfg, contacts, needs, stats, state)
    known = {row["domain"].lower() for row in contacts if row.get("domain")}
    known |= {row["domain"].lower() for row in needs if row.get("domain")}
    blocked = set(DEFAULT_BLOCKED) | {d.lower().strip() for d in discovery.get("blocked_domains", [])}
    blocked |= {d.lower().strip() for d in cfg["targeting"].get("exclude_domains", [])}
    queries = [str(q).strip() for q in discovery.get("queries", []) if str(q).strip()]
    if not queries:
        stats["warnings"].append("no discovery queries configured")
        return
    per_run = max(1, to_int(discovery.get("queries_per_run"), 6))
    # Rotate the query window per run (persisted) so repeated runs on the same day
    # keep covering fresh queries instead of retrying the same six.
    saved = to_int(state.get("discovery_offset"), 0) if state else 0
    start = (saved + dt.date.today().toordinal()) % len(queries)
    step = min(per_run, len(queries))
    chosen = [queries[(start + offset) % len(queries)] for offset in range(step)]
    if state is not None:
        state["discovery_offset"] = (saved + step) % len(queries)
    for query in chosen:
        try:
            results = search_web(cfg, query)
        except SetupError:
            raise
        except Exception as exc:
            stats["errors"].append("search '%s': %s" % (query, exc))
            continue
        for item in results:
            domain = domain_of(item.get("url", ""))
            if not domain or is_freemail(domain):
                continue
            if domain in known or domain in blocked:
                continue
            known.add(domain)
            company = guess_company_name(item.get("title", ""), "", domain)
            add_need(needs, domain, company, "query: " + query[:80],
                     "awaiting_contact_detail",
                     "Fetch the company site for a public business inbox, then qualify")
            stats["discovered"] += 1
        log("discovery: %d new candidate domains so far (%s)" % (stats["discovered"], query[:60]))


def ingest_seeds(cfg: Dict[str, Any], contacts: List[Dict[str, str]],
                 needs: List[Dict[str, str]], stats: Dict[str, Any]) -> None:
    discovery = cfg["discovery"]
    if not discovery.get("ingest_seeds", True):
        return
    known_domains = {row["domain"].lower() for row in contacts if row.get("domain")}
    known_domains |= {row["domain"].lower() for row in needs if row.get("domain")}
    known_emails = {row["email"].lower() for row in contacts if row.get("email")}
    for seed in discovery.get("seed_contacts", []):
        domain = domain_of("https://" + str(seed.get("domain", "")).strip())
        email = str(seed.get("email", "")).strip().lower()
        if not domain or not email or email in known_emails:
            continue
        known_emails.add(email)
        known_domains.add(domain)
        contacts.append({
            "id": "PSC-" + hashlib.sha1(email.encode()).hexdigest()[:8],
            "company": str(seed.get("company") or domain).strip(),
            "domain": domain,
            "website": "https://" + domain,
            "industry": str(seed.get("industry") or "other").strip(),
            "country": str(seed.get("country") or "").strip(),
            "contact_name": str(seed.get("contact_name") or "").strip(),
            "contact_title": str(seed.get("contact_title") or "").strip(),
            "email": email,
            "email_status": "seed",
            "source": "seed",
            "discovered_at": today_iso(),
            "score": str(seed.get("score") or 70),
            "stage": "new",
            "last_contact_at": "", "next_followup_at": "", "emails_sent": "0",
            "last_template": "", "last_subject": "", "reply_at": "",
            "reply_type": "", "booked_at": "",
            "notes": "added from config seed list",
        })
        stats["seeded"] += 1
    for raw_domain in discovery.get("seed_domains", []):
        domain = domain_of("https://" + str(raw_domain).strip())
        if domain and domain not in known_domains:
            known_domains.add(domain)
            add_need(needs, domain, domain.split(".")[0].title(), "seed_domain",
                     "awaiting_contact_detail", "Research the site for a public business inbox")


def enrich_pending(cfg: Dict[str, Any], needs: List[Dict[str, str]],
                   contacts: List[Dict[str, str]], stats: Dict[str, Any]) -> None:
    discovery = cfg["discovery"]
    limit = max(0, to_int(discovery.get("enrich_limit"), 20))
    budget = max(60, to_int(discovery.get("research_budget_seconds"), 900))
    started = time.time()
    known_domains = {row["domain"].lower() for row in contacts if row.get("domain")}
    # Spend the limited per-run research slots on the industries we are actually
    # targeting, instead of on whatever queries happened to run first.
    focus_words: List[str] = []
    for key in cfg["targeting"].get("focus_industries") or []:
        label = str(key).lower()
        focus_words.append(label.replace("_", " "))
        profile = industry_profile(cfg, label)
        focus_words.extend(str(word).lower() for word in profile.get("keywords") or [])
    focus_words = [word for word in focus_words if word]

    # A row that was already crawled and had no inbox is not worth a second
    # fetch today: retrying the same dead ends every run is what kept the fresh
    # lab candidates from ever being researched.
    retry_days = max(1, to_int(discovery.get("needs_retry_days"), 14))
    skip_domains = {bare_domain(d) for d in cfg["targeting"].get("exclude_domains") or []
                    if str(d).strip()}
    skip_domains |= {str(d).lower().strip() for d in discovery.get("blocked_domains") or []}
    now = dt.datetime.now(IST)

    def recently_checked(item: Dict[str, str]) -> bool:
        stamp = str(item.get("checked_at", "")).strip()
        if not stamp:
            return False
        try:
            seen = dt.datetime.fromisoformat(stamp)
        except ValueError:
            return False
        if seen.tzinfo is None:
            seen = seen.replace(tzinfo=IST)
        return now - seen < dt.timedelta(days=retry_days)

    def focus_rank(item: Dict[str, str]) -> Tuple[int, int, int]:
        text = " ".join([str(item.get("company", "")), str(item.get("source", ""))]).lower()
        fresh = 1 if str(item.get("checked_at", "")).strip() else 0
        # A trial sponsor is worth researching before an ordinary query hit.
        trial = 0 if str(item.get("source", "")).lower().startswith("clinicaltrials") else 1
        return (fresh, trial, 0 if any(word in text for word in focus_words) else 1)

    # Newest first inside each bucket: the labs found in this pass matter more
    # than a queue entry from two weeks ago.
    ordered = sorted(needs, key=lambda item: str(item.get("discovered_at", "")), reverse=True)
    ordered.sort(key=focus_rank)
    processed = 0
    found = 0
    unreachable = 0
    no_email = 0
    remaining: List[Dict[str, str]] = []
    for index, need in enumerate(ordered):
        domain = need.get("domain", "").lower()
        if not domain or domain in known_domains:
            continue
        if bare_domain(domain) in skip_domains:
            # Already ruled out for outreach (giants, the owner's exclusions);
            # crawling them again only spends the research budget.
            continue
        if recently_checked(need):
            remaining.append(need)
            continue
        if processed >= limit or time.time() - started > budget:
            # Leave the rest in needs_contact.csv for the next run instead of
            # letting a slow site eat the whole job.
            remaining.extend(item for item in ordered[index:]
                             if str(item.get("domain", "")).lower() not in known_domains)
            break
        processed += 1
        need["checked_at"] = now_iso()
        info = research_domain(cfg, domain)
        if info.get("error"):
            need["reason"] = info["error"]
            need["suggested_action"] = "Retry later; check the website manually"
            remaining.append(need)
            stats["needs_contact"] += 1
            unreachable += 1
            continue
        profile = build_profile(cfg, info, need.get("source", "discovery"))
        if (str(need.get("source", "")).lower().startswith("clinicaltrials")
                and profile["industry"] in ("other", "food_beverage", "cosmetics",
                                            "agrochemical")):
            # A registered trial sponsor is a clinical-stage company whatever a
            # thin homepage looks like, and the pharma profile is the one that fits.
            profile["industry"] = "pharmaceutical"
        if not profile.get("email"):
            need.update({
                "company": profile["company"] or need.get("company", ""),
                "industry": profile["industry"] if profile["industry"] != "other" else "",
                "country": profile["country"],
                "reason": "no public business email on site",
                "suggested_action": "Find a named R&D, regulatory or procurement contact and add them to contacts.csv",
            })
            remaining.append(need)
            stats["needs_contact"] += 1
            no_email += 1
            continue
        min_score = to_int(cfg["targeting"].get("min_score"), 45)
        added = {
            "id": "PSC-" + hashlib.sha1(profile["email"].encode()).hexdigest()[:8],
            "company": profile["company"] or need.get("company", ""),
            "domain": domain,
            "website": "https://" + domain,
            "industry": profile["industry"],
            "country": profile["country"],
            "contact_name": "", "contact_title": "",
            "email": profile["email"],
            "email_status": "public",
            "source": need.get("source", "discovery"),
            "discovered_at": today_iso(),
            "score": str(profile["score"]),
            "stage": "new",
            "last_contact_at": "", "next_followup_at": "", "emails_sent": "0",
            "last_template": "", "last_subject": "", "reply_at": "",
            "reply_type": "", "booked_at": "",
            "notes": profile["notes"],
        }
        contacts.append(added)
        known_domains.add(domain)
        stats["enriched"] += 1
        found += 1
        if profile["score"] >= min_score:
            stats["qualified"] += 1
        log("researched %s -> %s (%s, score %s)" % (
            domain, profile["email"], profile["industry"], profile["score"]))
    needs[:] = remaining
    if processed:
        # Without this line a run that finds nothing looks like it did nothing.
        log("research summary: %d site(s) checked, %d with an inbox, %d unreachable, "
            "%d without a public email" % (processed, found, unreachable, no_email))


# --------------------------------------------------------------------------- #
# Templates
# --------------------------------------------------------------------------- #

PLACEHOLDER_RE = re.compile(r"\{\{\s*([a-z0-9_]+)\s*\}\}")
CONDITIONAL_RE = re.compile(r"\{\{#if\s+([a-z0-9_]+)\s*\}\}(.*?)\{\{/if\}\}", re.S)
KNOWN_PLACEHOLDERS = {
    "company", "domain", "website", "industry", "country", "first_name",
    "contact_name", "contact_title", "sender_name", "sender_title", "sender_company",
    "sender_email", "sender_phone", "sender_address", "booking_url", "booking_line",
    "slot_1", "slot_2", "slot_3", "today", "date", "service_focus", "proof_point",
    "proof_point_title",
    "unsubscribe_email", "research_note", "site_summary", "need_line",
    "trial_line", "trial_summary", "trial_phase", "trial_condition",
}


def render(template: str, context: Dict[str, str]) -> str:
    def include(match: "re.Match[str]") -> str:
        return match.group(2) if context.get(match.group(1)) else ""

    def replace(match: "re.Match[str]") -> str:
        return str(context.get(match.group(1), ""))

    text = CONDITIONAL_RE.sub(include, template)
    text = PLACEHOLDER_RE.sub(replace, text)
    text = re.sub(r"[ \t]+\n", "\n", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def industry_profile(cfg: Dict[str, Any], key: str) -> Dict[str, Any]:
    profiles = cfg["targeting"].get("industry_profiles", {})
    return profiles.get(key) or profiles.get("other") or {}


def proposed_slots(cfg: Dict[str, Any], count: int) -> List[dt.datetime]:
    booking = cfg.get("booking", {})
    times = booking.get("slot_times") or ["11:00", "16:00"]
    allowed_days = cfg.get("agent", {}).get("send_window", {}).get("days") or [
        "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"
    ]
    now = dt.datetime.now(IST)
    slots: List[dt.datetime] = []
    for offset in range(0, 21):
        day = now.date() + dt.timedelta(days=offset)
        if day.strftime("%a") not in allowed_days:
            continue
        for time_text in times:
            pieces = str(time_text).split(":")
            if len(pieces) != 2:
                continue
            try:
                start = dt.datetime(day.year, day.month, day.day,
                                    int(pieces[0]), int(pieces[1]), tzinfo=IST)
            except ValueError:
                continue
            if start <= now + dt.timedelta(hours=12):
                continue
            slots.append(start)
            if len(slots) >= count:
                return slots
    return slots


def slot_label(slot: dt.datetime) -> str:
    return slot.strftime("%a %d %b, %H:%M IST")


NEED_PHRASES = [
    (("tech transfer", "technology transfer"), "tech transfer work"),
    (("stability", "shelf life"), "stability and shelf-life work"),
    (("method development", "method valid"), "analytical method development"),
    (("bioavailab", "bioequivalen"), "bioavailability work"),
    (("clinical trial", "clinical supply"), "clinical supply work"),
    (("regulatory submission", "regulatory"), "regulatory-ready documentation"),
    (("contract manufactur", "cdmo"), "CDMO capacity"),
    (("formulation", "preformulation"), "formulation development"),
]


def site_summary_from(notes: str) -> str:
    """The one-line 'what this company does' we learned from their own site."""
    match = re.search(r"about:\s*(.+?)(?:\s*\|\s*(?:signals|size):|$)", notes or "", re.S)
    if not match:
        return ""
    text = re.sub(r"\s+", " ", match.group(1)).strip(" .-|;,")
    if len(text) < 30:
        return ""
    if len(text) > 130:
        cut = text[:130].rsplit(" ", 1)[0]
        text = cut.rstrip(" .,;-")
    text = re.sub(r"\b(we|our|us)\b", lambda m: m.group(1), text, flags=re.I)
    return text


def need_line_from(notes: str) -> str:
    """Turn the site signals into the need we can name out loud in the email."""
    niche = re.search(r"niche:\s*([^|]+)", notes or "")
    if niche:
        # A named shortage reads better than the generic phrase: it shows we
        # read what they do rather than guessing from the industry label.
        phrase = niche.group(1).strip().strip(" .,;")
        if phrase:
            return phrase
    signals = ""
    match = re.search(r"signals:\s*([^|]+)", notes or "")
    if match:
        signals = match.group(1).lower()
    haystack = signals or (notes or "").lower()
    for keywords, phrase in NEED_PHRASES:
        if any(word in haystack for word in keywords):
            return phrase
    return "formulation, analytical or stability work"


def build_context(cfg: Dict[str, Any], row: Dict[str, str]) -> Dict[str, str]:
    company_cfg = cfg["company"]
    sender = cfg["sender"]
    profile = industry_profile(cfg, row.get("industry", ""))
    slots = proposed_slots(cfg, 3)
    labels = [slot_label(slot) for slot in slots] + ["", "", ""]
    url = booking_url(cfg)
    # Cold-email practice: the first email carries no link, only a question. A
    # reply is a stronger signal than a click, and link-free copy keeps the
    # intro out of promotions. The scheduler link goes in the booking email.
    booking_line = "Reply with a time that suits you and I'll send the invite."
    proof_point = str(profile.get("proof_point")
                      or "50+ scientists across eight service areas").strip()
    first_name = "there"
    name = (row.get("contact_name") or "").strip()
    if name:
        first_name = name.split()[0]
        if first_name.islower() or first_name.isupper():
            first_name = first_name.title()
    today = dt.datetime.now(IST)
    record = trial_record(row.get("source", ""))
    return {
        "company": row.get("company") or row.get("domain", ""),
        "domain": row.get("domain", ""),
        "website": row.get("website", ""),
        "industry": profile.get("label") or "specialty",
        "country": row.get("country", ""),
        "first_name": first_name,
        "contact_name": name,
        "contact_title": row.get("contact_title", ""),
        "sender_name": str(sender.get("name") or company_cfg.get("name", "")),
        "sender_title": str(sender.get("title") or company_cfg.get("name", "")),
        "sender_company": str(company_cfg.get("name", "")),
        "sender_email": str(sender.get("email", "")),
        "sender_phone": str(sender.get("phone") or company_cfg.get("phone", "")),
        "sender_address": str(company_cfg.get("address", "")),
        "booking_url": url,
        "booking_line": booking_line,
        "slot_1": labels[0],
        "slot_2": labels[1],
        "slot_3": labels[2],
        "today": today.strftime("%d %B %Y"),
        "date": today.strftime("%Y-%m-%d"),
        "service_focus": profile.get("service_focus") or "analytical, formulation and preclinical programmes",
        "proof_point": proof_point,
        "proof_point_title": proof_point[:1].upper() + proof_point[1:],
        "unsubscribe_email": str(sender.get("email", "")),
        "research_note": row.get("notes", ""),
        "site_summary": site_summary_from(row.get("notes", "")),
        "need_line": need_line_from(row.get("notes", "")),
        "trial_line": trial_line_from(record),
        "trial_summary": trial_summary_from(record),
        "trial_phase": record.get("phase", ""),
        "trial_condition": record.get("condition", ""),
    }


def pick_variant(templates: Dict[str, Any], sequence: str, row: Dict[str, str]) -> Dict[str, Any]:
    block = templates["sequences"][sequence]
    variants = block.get("variants") or []
    industry = row.get("industry", "")
    source = str(row.get("source", "")).lower()
    # A prospect found through its own trial record gets the copy written for
    # that record, whatever its website happens to call itself.
    by_source = [v for v in variants
                 if any(source.startswith(str(tag).lower())
                        for tag in (v.get("when", {}).get("sources") or []))]
    matching = [v for v in variants if industry in (v.get("when", {}).get("industries") or [])]
    fallback = [v for v in variants if not v.get("when", {}).get("industries")
                and not v.get("when", {}).get("sources")]
    pool = by_source or matching or fallback or variants
    if not pool:
        raise ConfigError("templates.json sequence '%s' has no usable variant" % sequence)
    digest = hashlib.sha256((row.get("email", "") + "|" + sequence).encode()).hexdigest()
    return pool[int(digest[:8], 16) % len(pool)]


def compose(cfg: Dict[str, Any], templates: Dict[str, Any], row: Dict[str, str],
            sequence: str) -> Tuple[str, str, str]:
    variant = pick_variant(templates, sequence, row)
    context = build_context(cfg, row)
    subject = render(variant.get("subject", ""), context)
    body = render(variant.get("body", ""), context)
    signature = render(templates["signature"]["text"], context)
    if sequence in ("followup_1", "followup_2", "booking") and row.get("last_subject"):
        subject = "Re: " + row["last_subject"].replace("Re: ", "").strip()
    full_body = body.rstrip() + "\n\n" + signature
    return subject, full_body, str(variant.get("id", sequence))


def html_body(text: str) -> str:
    escaped = html.escape(text)
    linked = re.sub(r"(https?://[^\s<]+)",
                    lambda m: '<a href="%s" style="color:#0b5f4a">%s</a>' % (m.group(1), m.group(1)),
                    escaped)
    paragraphs = linked.replace("\n\n", "</p><p>").replace("\n", "<br>")
    return (
        '<html><body style="margin:0;padding:0;background:#f5f7f6">'
        '<div style="max-width:600px;margin:0 auto;padding:28px 26px;background:#ffffff;'
        'font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;font-size:15px;'
        'line-height:1.55;color:#1c2b28">'
        "<p>" + paragraphs + "</p>"
        "</div></body></html>"
    )


def build_message(cfg: Dict[str, Any], row: Dict[str, str], subject: str, body: str,
                  ics: Optional[str] = None,
                  thread_ids: Optional[List[str]] = None) -> EmailMessage:
    settings = smtp_settings(cfg) or {
        "from_email": str(cfg["sender"].get("email", "")),
        "from_name": str(cfg["sender"].get("name") or cfg["company"].get("name", "")),
        "reply_to": str(cfg["sender"].get("reply_to") or cfg["sender"].get("email", "")),
    }
    if not settings["from_email"]:
        raise SetupError("SMTP is not configured (SMTP_HOST / SMTP_PASSWORD / FROM_EMAIL)")
    sender_domain = settings["from_email"].split("@")[-1]
    message = EmailMessage()
    message["From"] = formataddr((settings["from_name"], settings["from_email"]))
    message["To"] = formataddr((row.get("contact_name", ""), row["email"]))
    message["Reply-To"] = settings["reply_to"]
    message["Subject"] = subject
    message["Date"] = formatdate(localtime=True)
    message["Message-ID"] = make_msgid(domain=sender_domain)
    message["List-Unsubscribe"] = "<mailto:%s?subject=unsubscribe>" % settings["from_email"]
    message["X-Outreach-Agent"] = "prescrivio-outreach/1"
    if thread_ids:
        # Follow-ups belong in the same thread as the intro: it reads as a
        # continuation in the recipient's inbox instead of a second cold email.
        message["In-Reply-To"] = thread_ids[-1]
        message["References"] = " ".join(thread_ids[-5:])
    message.set_content(body)
    # Cold outreach goes out as plain text unless config asks for the HTML part:
    # a single short text body reads like a person writing, and it keeps the
    # intro out of the promotions tab that swallows template-shaped mail.
    if cfg.get("sending", {}).get("html_part", True):
        message.add_alternative(html_body(body), subtype="html")
    if ics:
        message.add_attachment(ics.encode("utf-8"), maintype="text", subtype="calendar",
                               filename="prescrivio-intro-call.ics")
    return message


def build_ics(cfg: Dict[str, Any], row: Dict[str, str], start: dt.datetime) -> str:
    settings = smtp_settings(cfg) or {}
    duration = to_int(cfg.get("booking", {}).get("duration_minutes"), 30) or 30
    end = start + dt.timedelta(minutes=duration)
    fmt = "%Y%m%dT%H%M%SZ"
    uid = "prescrivio-%s@%s" % (
        hashlib.sha1((row.get("email", "") + start.isoformat()).encode()).hexdigest()[:16],
        settings.get("from_email", "prescrivio.com").split("@")[-1],
    )
    title = "Intro call: Prescrivio x %s" % (row.get("company") or row.get("domain", "your team"))
    description = ("20-30 minute introduction with %s. Agenda: your current programmes, "
                   "where extra capacity helps, and next steps." % settings.get("from_name", "Prescrivio"))

    def clean(value: str) -> str:
        return value.replace("\\", "\\\\").replace(";", r"\;").replace(",", r"\,").replace("\n", " ")

    lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Prescrivio//Outreach Agent//EN",
        "CALSCALE:GREGORIAN",
        "METHOD:REQUEST",
        "BEGIN:VEVENT",
        "UID:" + uid,
        "DTSTAMP:" + dt.datetime.now(dt.timezone.utc).strftime(fmt),
        "DTSTART:" + start.astimezone(dt.timezone.utc).strftime(fmt),
        "DTEND:" + end.astimezone(dt.timezone.utc).strftime(fmt),
        "SUMMARY:" + clean(title),
        "DESCRIPTION:" + clean(description),
        "LOCATION:" + clean("Video call (link to follow)"),
        "ORGANIZER;CN=%s:mailto:%s" % (clean(str(settings.get("from_name", "Prescrivio"))),
                                       settings.get("from_email", "")),
        "ATTENDEE;CN=%s;RSVP=TRUE:mailto:%s" % (
            clean(row.get("contact_name") or row.get("email", "")), row.get("email", "")),
        "STATUS:CONFIRMED",
        "SEQUENCE:0",
        "END:VEVENT",
        "END:VCALENDAR",
    ]
    return "\r\n".join(lines) + "\r\n"


# --------------------------------------------------------------------------- #
# Mail transport
# --------------------------------------------------------------------------- #

def smtp_send(cfg: Dict[str, Any], message: EmailMessage, recipient: str) -> str:
    settings = smtp_settings(cfg)
    if not settings:
        raise SetupError("SMTP is not configured")
    context = ssl.create_default_context()
    if settings["port"] == 465:
        server: Any = smtplib.SMTP_SSL(settings["host"], settings["port"],
                                       context=context, timeout=40)
    else:
        server = smtplib.SMTP(settings["host"], settings["port"], timeout=40)
        server.starttls(context=context)
    try:
        server.login(settings["username"], settings["password"])
        server.send_message(message, from_addr=settings["from_email"], to_addrs=[recipient])
    finally:
        try:
            server.quit()
        except Exception:
            pass
    return str(message.get("Message-ID", ""))


def write_outbox(message: EmailMessage, row: Dict[str, str]) -> str:
    day_dir = REPORT_DIR / "dry-run" / today_iso()
    day_dir.mkdir(parents=True, exist_ok=True)
    safe = re.sub(r"[^a-z0-9]+", "-", (row.get("email") or "email").lower()).strip("-")[:60]
    path = day_dir / (safe + ".eml")
    path.write_bytes(message.as_bytes())
    return str(path)


def sent_today(state: Dict[str, Any]) -> int:
    return to_int(state.get("sent", {}).get(today_iso()), 0)


def record_send(state: Dict[str, Any], message_id: str, row: Dict[str, str]) -> None:
    day = today_iso()
    state.setdefault("sent", {})[day] = to_int(state.get("sent", {}).get(day), 0) + 1
    thread = state.setdefault("threads", {}).setdefault(row["email"].lower(), {"message_ids": []})
    if message_id:
        thread["message_ids"] = (thread.get("message_ids") or [])[-20:] + [message_id]
    thread["last_subject"] = row.get("last_subject", "")
    thread["last_at"] = now_iso()


def next_followup_date(cfg: Dict[str, Any], row: Dict[str, str], sent_count: int) -> str:
    sequence = cfg["sending"].get("followups") or []
    index = sent_count - 1
    if index < 0 or index >= len(sequence):
        return ""
    after_days = to_int(sequence[index].get("after_days"), 4)
    return (dt.datetime.now(IST).date() + dt.timedelta(days=max(1, after_days))).isoformat()


def send_sequence(cfg: Dict[str, Any], templates: Dict[str, Any], row: Dict[str, str],
                  sequence: str, state: Dict[str, Any], dry: bool,
                  stats: Dict[str, Any]) -> bool:
    subject, body, variant_id = compose(cfg, templates, row, sequence)
    ics = None
    if sequence == "booking":
        slots = proposed_slots(cfg, 1)
        if slots and cfg.get("booking", {}).get("attach_ics", True) and not booking_url(cfg):
            ics = build_ics(cfg, row, slots[0])
    thread_ids: List[str] = []
    if sequence != "initial":
        stored = state.get("threads", {}).get(row["email"].lower()) or {}
        thread_ids = [str(item) for item in stored.get("message_ids") or [] if str(item).strip()]
    message = build_message(cfg, row, subject, body, ics, thread_ids)
    if dry:
        path = write_outbox(message, row)
        stats["outbox"].append({"company": row.get("company", ""), "email": row.get("email", ""),
                                "sequence": sequence, "subject": subject, "file": path})
        stats["sends"] += 1
        return True
    message_id = smtp_send(cfg, message, row["email"])
    record_send(state, message_id, row)
    row["emails_sent"] = str(to_int(row.get("emails_sent"), 0) + 1)
    row["last_contact_at"] = today_iso()
    row["last_template"] = variant_id
    if sequence == "initial":
        row["stage"] = "contacted"
        row["last_subject"] = subject
    elif sequence.startswith("followup"):
        row["stage"] = "followed_up"
    elif sequence == "booking":
        row["stage"] = "booking_offered"
        row["booking_sent"] = "1"
    row["next_followup_at"] = next_followup_date(cfg, row, to_int(row.get("emails_sent"), 0))
    if sequence == "booking":
        row["next_followup_at"] = ""
    stats["sends"] += 1
    if sequence == "initial":
        stats["contacted"] += 1
    elif sequence.startswith("followup"):
        stats["followed_up"] += 1
    elif sequence == "booking":
        stats["booking_emails"] += 1
    return True


# --------------------------------------------------------------------------- #
# Replies
# --------------------------------------------------------------------------- #

def message_text(raw_message: Any) -> str:
    if raw_message.is_multipart():
        for part in raw_message.walk():
            if part.get_content_type() == "text/plain" and not part.get_filename():
                payload = part.get_payload(decode=True) or b""
                return payload.decode(part.get_content_charset() or "utf-8", "replace")
        for part in raw_message.walk():
            if part.get_content_type() == "text/html":
                payload = part.get_payload(decode=True) or b""
                return page_text(payload.decode(part.get_content_charset() or "utf-8", "replace"))
        return ""
    payload = raw_message.get_payload(decode=True) or b""
    text = payload.decode(raw_message.get_content_charset() or "utf-8", "replace")
    if raw_message.get_content_type() == "text/html":
        return page_text(text)
    return text


def trim_reply(body: str) -> str:
    """Drop the quoted original so our own signature cannot be read as an unsubscribe."""
    cut = body.split("If this is not relevant")[0]
    kept: List[str] = []
    for line in cut.splitlines():
        stripped = line.strip()
        if stripped.startswith(">"):
            continue
        if re.match(r"(?i)^on .+wrote:$", stripped) or re.match(r"(?i)^from:\s", stripped):
            break
        kept.append(line)
    return "\n".join(kept)[:6000]


def classify_reply(subject: str, body: str, headers: Dict[str, str], stage: str) -> str:
    text = ("%s\n%s" % (subject, body)).lower()
    if str(headers.get("auto-submitted", "")).lower() in ("auto-replied", "auto-generated"):
        return "auto_reply"
    if any(keyword in text for keyword in OOO_KW):
        return "auto_reply"
    if subject.strip().lower() == "unsubscribe" or any(keyword in text for keyword in UNSUB_KW):
        return "unsubscribe"
    if any(keyword in text for keyword in NEG_KW):
        return "declined"
    if any(keyword in text for keyword in LATER_KW):
        return "later"
    if any(keyword in text for keyword in ACK_KW) and not any(k in text for k in STRONG_YES_KW):
        return "auto_acknowledged"
    if stage in ("booking_offered", "interested") and any(k in text for k in BOOKED_KW):
        return "booked"
    if any(keyword in text for keyword in POS_KW):
        return "interested"
    return "unclear"


def imap_connect(settings: Dict[str, Any]) -> Any:
    return imaplib.IMAP4_SSL(settings["host"], settings["port"])


def fetch_candidate_messages(cfg: Dict[str, Any], since: dt.date, contacts: List[Dict[str, str]],
                             max_messages: int) -> List[Dict[str, Any]]:
    settings = imap_settings(cfg)
    if not settings:
        return []
    by_email = {row["email"].lower(): row for row in contacts if row.get("email")}
    by_domain = {row["domain"].lower(): row for row in contacts if row.get("domain")}
    own = str(cfg["sender"].get("email", "")).lower()
    found: List[Dict[str, Any]] = []
    connection = imap_connect(settings)
    try:
        connection.login(settings["username"], settings["password"])
        connection.select("INBOX")
        status, data = connection.search(None, "SINCE", since.strftime("%d-%b-%Y"))
        if status != "OK":
            return []
        numbers = (data[0] or b"").split()[-max_messages:]
        for number in numbers:
            status, parts = connection.fetch(
                number,
                "(BODY.PEEK[HEADER.FIELDS (FROM SUBJECT DATE MESSAGE-ID IN-REPLY-TO AUTO-SUBMITTED)])",
            )
            if status != "OK" or not parts or not isinstance(parts[0], tuple):
                continue
            headers = message_from_bytes(parts[0][1])
            from_address = parseaddr(headers.get("From", ""))[1].lower()
            subject = str(headers.get("Subject", ""))
            domain = from_address.split("@")[-1] if "@" in from_address else ""
            is_bounce = any(token in from_address for token in ("mailer-daemon", "postmaster"))
            contact = by_email.get(from_address) or by_domain.get(domain)
            if not is_bounce and (not contact or from_address == own):
                continue
            status, body_parts = connection.fetch(number, "(RFC822)")
            if status != "OK" or not body_parts or not isinstance(body_parts[0], tuple):
                continue
            parsed = message_from_bytes(body_parts[0][1])
            found.append({
                "number": number,
                "message_id": str(headers.get("Message-ID", "")).strip(),
                "from": from_address,
                "subject": subject,
                "date": str(headers.get("Date", "")),
                "headers": {"auto-submitted": str(headers.get("Auto-Submitted", "")),
                            "in-reply-to": str(headers.get("In-Reply-To", ""))},
                "body": message_text(parsed)[:8000],
                "contact": contact,
                "is_bounce": is_bounce,
            })
            try:
                connection.store(number, "+FLAGS", "\\Seen")
            except Exception:
                pass
    finally:
        try:
            connection.logout()
        except Exception:
            pass
    return found


def process_replies(cfg: Dict[str, Any], templates: Dict[str, Any], state: Dict[str, Any],
                    contacts: List[Dict[str, str]], stats: Dict[str, Any], dry: bool) -> None:
    settings = imap_settings(cfg)
    if not settings:
        stats["warnings"].append("IMAP not configured: replies are not checked")
        return
    lookback = max(1, to_int(cfg.get("replies", {}).get("lookback_days"), 10))
    max_messages = max(10, to_int(cfg.get("replies", {}).get("max_messages"), 120))
    since = dt.datetime.now(IST).date() - dt.timedelta(days=lookback)
    try:
        messages = fetch_candidate_messages(cfg, since, contacts, max_messages)
    except Exception as exc:
        stats["errors"].append("IMAP: %s" % exc)
        return
    processed = set(state.get("processed_ids", []))
    for item in messages:
        key = item["message_id"] or ("%s|%s|%s" % (item["from"], item["subject"], item["date"]))
        if key in processed:
            continue
        processed.add(key)
        row = item.get("contact")
        if item.get("is_bounce"):
            target = ""
            for candidate in contacts:
                if candidate.get("email") and candidate["email"].lower() in item["body"].lower():
                    target = candidate["email"].lower()
                    row = candidate
                    break
            if row:
                row["stage"] = "bounced"
                row["reply_type"] = "bounce"
                suppress(state, row["email"], "bounced")
                stats["bounces"] += 1
                log("bounce recorded for %s" % row["email"], "warn")
            continue
        if not row:
            continue
        verdict = classify_reply(item["subject"], trim_reply(item["body"]),
                                 item["headers"], row.get("stage", ""))
        if verdict == "auto_reply":
            stats["auto_replies"] += 1
            if row.get("stage") in ("contacted", "followed_up"):
                row["next_followup_at"] = (
                    dt.datetime.now(IST).date() + dt.timedelta(days=5)).isoformat()
            continue
        if verdict == "auto_acknowledged":
            # A company acknowledgement ("we received your email, reference #...") is
            # contact, not interest: keep following up on a slower cadence.
            stats["auto_replies"] += 1
            row["stage"] = "auto_acknowledged"
            row["reply_type"] = "auto_acknowledged"
            row["next_followup_at"] = (
                dt.datetime.now(IST).date() + dt.timedelta(days=6)).isoformat()
            continue
        row["reply_at"] = today_iso()
        row["reply_type"] = verdict
        stats["replies"] += 1
        if verdict == "unsubscribe":
            row["stage"] = "unsubscribed"
            suppress(state, row["email"], "unsubscribe")
            stats["unsubscribed"] += 1
            continue
        if verdict == "declined":
            row["stage"] = "not_interested"
            row["next_followup_at"] = ""
            suppress(state, row["email"], "declined")
            stats["declined"] += 1
            continue
        if verdict == "later":
            row["stage"] = "closed"
            row["next_followup_at"] = (
                dt.datetime.now(IST).date() + dt.timedelta(days=90)).isoformat()
            row["notes"] = (row.get("notes", "") + " | asked to reconnect later").strip(" |")
            stats["later"] += 1
            continue
        if verdict == "booked":
            row["stage"] = "booked"
            row["booked_at"] = today_iso()
            row["next_followup_at"] = ""
            stats["booked"] += 1
            dismiss_escalation(state, row["email"], "ready for the intro call")
            escalate(state, row, item["subject"], "call booked - join the meeting")
            log("BOOKED: %s (%s)" % (row.get("company"), row["email"]))
            continue
        if verdict == "interested":
            stats["interested"] += 1
            row["next_followup_at"] = ""
            if not row.get("booking_sent"):
                if dry:
                    escalate(state, row, item["subject"], "dry run: would send booking options")
                else:
                    try:
                        send_sequence(cfg, templates, row, "booking", state, False, stats)
                        log("sent booking options to %s" % row["email"])
                    except Exception as exc:
                        stats["errors"].append("booking email to %s: %s" % (row["email"], exc))
                        escalate(state, row, item["subject"], "interested, booking email failed")
            if row.get("booking_sent"):
                row["stage"] = "booking_offered"
                escalate(state, row, item["subject"], "ready for the intro call")
            else:
                row["stage"] = "interested"
            continue
        stats["unclear"] += 1
        escalate(state, row, item["subject"], "reply needs a human answer")
        log("reply from %s needs attention: %s" % (row["email"], item["subject"][:70]), "warn")
    state["processed_ids"] = list(processed)[-3000:]
    state["last_reply_check"] = now_iso()
    prune_escalations(state)


# --------------------------------------------------------------------------- #
# Outreach planning
# --------------------------------------------------------------------------- #

def plan_outreach(cfg: Dict[str, Any], templates: Dict[str, Any], state: Dict[str, Any],
                  contacts: List[Dict[str, str]], stats: Dict[str, Any], dry: bool,
                  limit_override: Optional[int]) -> None:
    min_score = to_int(cfg["sending"].get("min_score") or cfg["targeting"].get("min_score"), 45)
    limit = limit_override if limit_override is not None else to_int(cfg["sending"].get("daily_limit"), 15)
    remaining = max(0, limit - sent_today(state) - stats["sends"])
    if remaining <= 0:
        stats["warnings"].append("daily send limit reached")
        return
    contacted_domains = {row["domain"].lower() for row in contacts
                         if row.get("domain") and row.get("stage") not in ("new", "")}
    targeting = cfg["targeting"]
    focus = {str(item).strip().lower() for item in targeting.get("focus_industries") or []}
    # The owner's ask is narrow: small pharmaceutical units that want a partner.
    # Mailing a lead-gen vendor or a global generics giant wastes the daily cap,
    # so both conditions are enforced before a prospect can be contacted.
    require_focus = bool(targeting.get("require_focus_industry"))
    require_size = bool(targeting.get("require_size_signal"))
    excluded = {bare_domain(domain) for domain in targeting.get("exclude_domains") or []
                if str(domain).strip()}
    partner_words = [str(word).lower() for word in targeting.get("partner_signals") or []
                     if str(word).strip()]
    # Press and investor desks answer nothing, and a global manufacturer does not
    # need a small partner. Both wasted a send on 2026-12-14, so both are checked.
    blocked_inboxes = [str(word).lower() for word in targeting.get("blocked_inbox_words") or []
                       if str(word).strip()]
    large_signals = [str(word).lower() for word in targeting.get("large_company_signals") or []
                     if str(word).strip()]
    skipped_role = 0
    # Small testing labs and CROs are a segment of their own: they already run
    # studies for other companies, so they have both the client record and the
    # reason to hand us the work they have to decline. They reach the queue on
    # that evidence rather than on a self-described size line.
    lab_config = targeting.get("lab_partner") or {}
    lab_industries = {str(key).lower() for key in lab_config.get("industries") or []
                      if str(key).strip()}
    # A lab reads as "medical_device" or "pharmaceutical" about as often as
    # "testing laboratory", so the segment is recognised from what the site
    # says it does, not only from its industry label.
    lab_signals = [str(sig).lower() for sig in lab_config.get("signals") or []
                   if str(sig).strip()]
    lab_required = [str(sig).lower() for sig in lab_config.get("require_signals") or []
                    if str(sig).strip()]
    lab_blocked = [str(sig).lower() for sig in lab_config.get("exclude_signals") or []
                   if str(sig).strip()]
    lab_flags: Dict[str, bool] = {}
    skipped_focus = 0
    skipped_big = 0
    candidates = []
    near_miss: List[Dict[str, str]] = []
    for row in contacts:
        if row.get("stage") not in ("new", ""):
            continue
        if not row.get("email") or is_suppressed(state, row["email"]):
            continue
        if blocked_inboxes and is_role_inbox(row["email"], blocked_inboxes):
            skipped_role += 1
            continue
        if to_int(row.get("score"), 0) < min_score:
            continue
        if row["domain"].lower() in contacted_domains:
            continue
        if bare_domain(row["domain"]) in excluded:
            # The owner asked us never to approach these companies, whatever
            # the score says.
            continue
        notes_text = str(row.get("notes", "")).lower()
        # A sponsor with a live trial has already proved it runs real work, so
        # the registry record stands in for the size line and the industry label
        # when neither matches the usual filters.
        trial_source = str(row.get("source", "")).lower().startswith("clinicaltrials")
        if "big:" in notes_text:
            # A household-name manufacturer or a global CRO does not need us.
            skipped_big += 1
            continue
        industry_key = str(row.get("industry", "")).lower()
        row_key = str(row.get("id") or row.get("email") or row.get("domain")).lower()
        partner_lab = False
        looks_like_lab = (industry_key in lab_industries
                          or any(sig in notes_text for sig in lab_signals))
        if looks_like_lab:
            partner_lab = ((not lab_required
                            or any(sig in notes_text for sig in lab_required))
                           and not any(sig in notes_text for sig in lab_blocked))
        if partner_lab and industry_key not in lab_industries:
            # Same evidence, same segment: the lab copy and the lab profile fit
            # a testing lab however its site happened to be filed.
            row["industry"] = "testing_lab"
            industry_key = "testing_lab"
        lab_flags[row_key] = partner_lab
        if (require_focus and focus and industry_key not in focus
                and not partner_lab and not trial_source):
            skipped_focus += 1
            continue
        if (require_size and "size:" not in notes_text and not partner_lab
                and not trial_source):
            near_miss.append(row)
            continue
        candidates.append(row)
    if skipped_focus:
        stats["warnings"].append("%d prospect(s) held back: outside the focus industries" % skipped_focus)
    if skipped_big:
        stats["warnings"].append("%d prospect(s) held back: large company, wrong fit" % skipped_big)
    if skipped_role:
        stats["warnings"].append("%d prospect(s) held back: press or investor inbox" % skipped_role)

    def niche_of(row: Dict[str, str]) -> Tuple[str, str, int]:
        return detect_demand_niche(targeting, str(row.get("notes", "")))

    def candidate_rank(row: Dict[str, str]) -> Tuple[int, int, int, int, int, str]:
        notes = str(row.get("notes", "")).lower()
        partner = 0 if any(word in notes for word in partner_words) else 1
        industry = str(row.get("industry", "")).lower()
        # A company paying for a trial today is the most concrete need we can
        # find, so it leads; then demand-led niches, where supply is thin.
        trial = 0 if str(row.get("source", "")).lower().startswith("clinicaltrials") else 1
        niche = 0 if niche_of(row)[2] else 1
        return (trial, niche, partner, 0 if industry in focus else 1,
                -to_int(row.get("score"), 0), row.get("discovered_at", ""))

    # Partnership-minded small pharma first, then by score.
    candidates.sort(key=candidate_rank)
    lab_cap = to_int(cfg["sending"].get("lab_segment_limit"), 0)
    if lab_cap > 0 and lab_flags:
        def is_lab(row: Dict[str, str]) -> bool:
            key = str(row.get("id") or row.get("email") or row.get("domain")).lower()
            return bool(lab_flags.get(key))

        labs = [row for row in candidates if is_lab(row)][:lab_cap]
        makers = [row for row in candidates if not is_lab(row)]
        if labs:
            # The labs are what this pass is for, so they go out first and the
            # remaining slots keep the small-maker queue moving.
            candidates = labs + makers
    # The size line is a quality filter, not a reason to mail nobody: most small
    # makers never write "we are a small team". When too few sites qualify,
    # top up with the best-scoring formulation or manufacturing prospects.
    fallback_limit = to_int(cfg["sending"].get("size_fallback_limit"), 0) if require_size else 0
    if fallback_limit > 0 and near_miss and len(candidates) < remaining:
        maker_words = [str(word).lower() for word in targeting.get("fallback_signals") or []
                       if str(word).strip()]
        provider_words = [str(word).lower()
                          for word in targeting.get("service_provider_signals") or []
                          if str(word).strip()]
        eligible = [row for row in near_miss
                    if any(word in str(row.get("notes", "")).lower() for word in maker_words)
                    and not any(word in str(row.get("notes", "")).lower()
                                for word in provider_words)
                    # Without a size line the site is the only evidence left, so a
                    # global self-description disqualifies the row here.
                    and not looks_large(str(row.get("notes", "")), large_signals)]
        eligible.sort(key=candidate_rank)
        extra = [row for row in eligible if row not in candidates][:fallback_limit]
        if extra:
            stats["warnings"].append(
                "%d prospect(s) mailed without a size line: best-scoring formulation or "
                "manufacturing sites" % len(extra))
            candidates.extend(extra)
    held = [row for row in near_miss if row not in candidates]
    if held:
        stats["warnings"].append("%d prospect(s) held back: no formulation or manufacturing "
                                 "work on their site" % len(held))
    chosen = candidates[:remaining]
    trial_rows = [row for row in chosen
                  if str(row.get("source", "")).lower().startswith("clinicaltrials")]
    if trial_rows:
        stats["warnings"].append(
            "%d prospect(s) mailed through their own trial record" % len(trial_rows))
    niche_rows = [row for row in chosen if niche_of(row)[2]]
    if niche_rows:
        names: List[str] = []
        for row in niche_rows:
            label = niche_of(row)[0] or "demand niche"
            if label not in names:
                names.append(label)
        stats["warnings"].append("%d prospect(s) in demand niches this pass: %s"
                                 % (len(niche_rows), ", ".join(names)))
    delay = float(cfg["sending"].get("delay_seconds", 3) or 0)
    for row in chosen:
        try:
            send_sequence(cfg, templates, row, "initial", state, dry, stats)
            contacted_domains.add(row["domain"].lower())
            if not dry:
                log("sent intro to %s (%s)" % (row["email"], row.get("company")))
                if delay:
                    time.sleep(delay)
        except SetupError:
            raise
        except Exception as exc:
            stats["errors"].append("intro to %s: %s" % (row.get("email"), exc))
    remaining = max(0, limit - sent_today(state) - stats["sends"])
    if remaining <= 0:
        return
    followups = cfg["sending"].get("followups") or []
    due = []
    for row in contacts:
        if row.get("stage") not in ("contacted", "followed_up"):
            continue
        if row.get("next_followup_at") and row["next_followup_at"] <= today_iso():
            if to_int(row.get("emails_sent"), 0) >= 1 + len(followups):
                continue
            if is_suppressed(state, row["email"]):
                continue
            due.append(row)
    due.sort(key=lambda r: r.get("next_followup_at", ""))
    for row in due[:remaining]:
        sent_count = to_int(row.get("emails_sent"), 0)
        sequence = "followup_%d" % min(sent_count, len(followups))
        if sequence not in templates["sequences"]:
            continue
        try:
            send_sequence(cfg, templates, row, sequence, state, dry, stats)
            if not dry:
                log("sent %s to %s" % (sequence, row["email"]))
                if delay:
                    time.sleep(delay)
        except SetupError:
            raise
        except Exception as exc:
            stats["errors"].append("%s to %s: %s" % (sequence, row.get("email"), exc))


# --------------------------------------------------------------------------- #
# Reporting
# --------------------------------------------------------------------------- #

def new_stats() -> Dict[str, Any]:
    return {
        "discovered": 0, "enriched": 0, "qualified": 0, "seeded": 0,
        "contacted": 0, "followed_up": 0, "booking_emails": 0, "sends": 0,
        "needs_contact": 0, "interested": 0, "booked": 0, "declined": 0,
        "unsubscribed": 0, "bounces": 0, "auto_replies": 0, "later": 0,
        "replies": 0, "unclear": 0, "outbox": [], "warnings": [], "errors": [],
    }


def funnel_counts(contacts: List[Dict[str, str]]) -> Dict[str, int]:
    counts: Dict[str, int] = {}
    for row in contacts:
        stage = row.get("stage") or "new"
        counts[stage] = counts.get(stage, 0) + 1
    return counts


def render_report(cfg: Dict[str, Any], stats: Dict[str, Any], contacts: List[Dict[str, str]],
                  needs: List[Dict[str, str]], state: Dict[str, Any], dry: bool,
                  started: dt.datetime) -> str:
    counts = funnel_counts(contacts)
    day = today_iso()
    lines: List[str] = []
    lines.append("# Outreach run - %s%s" % (day, " (dry run)" if dry else ""))
    lines.append("")
    lines.append("Agent: %s  " % cfg.get("agent", {}).get("name", "Prescrivio outreach"))
    lines.append("Started %s IST, finished %s IST  " % (
        started.strftime("%H:%M"), dt.datetime.now(IST).strftime("%H:%M")))
    lines.append("Sending identity: %s  " % cfg["sender"].get("email", ""))
    lines.append("Search provider: %s  " % (cfg["discovery"].get("provider") or "none"))
    lines.append("Booking: %s" % (booking_url(cfg) or "no scheduler link - agent proposes slots and attaches an invite"))
    lines.append("")
    lines.append("## This run")
    lines.append("")
    lines.append("| Metric | Count |")
    lines.append("| --- | --- |")
    prepared: Dict[str, int] = {}
    for item in stats["outbox"]:
        prepared[item["sequence"]] = prepared.get(item["sequence"], 0) + 1
    suffix = "prepared" if dry else "sent"
    metrics = [
        ("New companies discovered", stats.get("discovered", 0)),
        ("Sites researched", stats.get("enriched", 0)),
        ("Qualified contacts", stats.get("qualified", 0)),
        ("Intro emails " + suffix,
         prepared.get("initial", 0) if dry else stats.get("contacted", 0)),
        ("Follow-ups " + suffix,
         prepared.get("followup_1", 0) + prepared.get("followup_2", 0) if dry
         else stats.get("followed_up", 0)),
        ("Booking emails " + suffix,
         prepared.get("booking", 0) if dry else stats.get("booking_emails", 0)),
        ("Replies received", stats.get("replies", 0)),
        ("Calls booked", stats.get("booked", 0)),
        ("Declined", stats.get("declined", 0)),
        ("Unsubscribed", stats.get("unsubscribed", 0)),
        ("Bounces", stats.get("bounces", 0)),
        ("Auto-replies", stats.get("auto_replies", 0)),
        ("Replies needing you", stats.get("unclear", 0)),
    ]
    for label, value in metrics:
        lines.append("| %s | %d |" % (label, value))
    lines.append("")
    lines.append("## Pipeline (all contacts)")
    lines.append("")
    lines.append("| Stage | Contacts |")
    lines.append("| --- | --- |")
    for stage in ("new", "contacted", "followed_up", "booking_offered", "booked",
                  "not_interested", "unsubscribed", "bounced", "closed"):
        lines.append("| %s | %d |" % (stage, counts.get(stage, 0)))
    lines.append("")
    open_threads = [row for row in contacts
                    if row.get("stage") in ("contacted", "followed_up", "booking_offered",
                                            "interested", "auto_acknowledged")]
    open_threads.sort(key=lambda r: r.get("next_followup_at") or "9999-99-99")
    if open_threads:
        lines.append("## Open threads and follow-ups")
        lines.append("")
        lines.append("| Company | Email | Stage | Mails | Next follow-up |")
        lines.append("| --- | --- | --- | --- | --- |")
        for row in open_threads[:25]:
            lines.append("| %s | %s | %s | %s | %s |" % (
                row.get("company") or row.get("domain", ""), row.get("email", ""),
                row.get("stage", ""), row.get("emails_sent", "0"),
                row.get("next_followup_at") or "-"))
        if len(open_threads) > 25:
            lines.append("| ... %d more in data/contacts.csv | | | | |" % (len(open_threads) - 25))
        lines.append("")
    if stats["outbox"]:
        lines.append("## Emails prepared (nothing was sent)")
        lines.append("")
        for item in stats["outbox"]:
            lines.append("- %s <%s> - %s - `%s`" % (
                item["company"], item["email"], item["subject"], item["file"]))
        lines.append("")
    if stats.get("planned_contacts"):
        lines.append("## Prospects that would be contacted")
        lines.append("")
        for row in stats["planned_contacts"]:
            lines.append("- %s - %s - score %s - %s" % (
                row.get("company"), row.get("email"), row.get("score"), row.get("industry")))
        lines.append("")
    booked = [row for row in contacts if row.get("stage") == "booked"]
    if booked:
        lines.append("## Intro calls booked - you attend these")
        lines.append("")
        for row in booked:
            lines.append("- %s - %s - booked %s" % (row.get("company"), row.get("email"),
                                                     row.get("booked_at") or "recently"))
        lines.append("")
    open_escalations = [item for item in state.get("escalations", [])
                        if item.get("reason") != "call booked - join the meeting"]
    if open_escalations:
        lines.append("## Needs your attention")
        lines.append("")
        for item in open_escalations[-15:]:
            lines.append("- %s <%s> - %s (%s)" % (
                item.get("company"), item.get("email"), item.get("reason"),
                item.get("subject", "")[:80]))
        lines.append("")
    pending = sorted(needs, key=lambda n: n.get("discovered_at", ""), reverse=True)[:10]
    if pending:
        lines.append("## Awaiting a contact detail (%d total)" % len(needs))
        lines.append("")
        for row in pending:
            lines.append("- %s (%s) - %s" % (row.get("company"), row.get("domain"),
                                             row.get("reason", "unresearched")))
        lines.append("")
    if stats["warnings"] or stats["errors"]:
        lines.append("## Warnings and errors")
        lines.append("")
        for warning in stats["warnings"]:
            lines.append("- warning: %s" % warning)
        for error in stats["errors"][:25]:
            lines.append("- error: %s" % error)
        lines.append("")
    lines.append("## Next actions")
    lines.append("")
    if dry:
        lines.append("- Review the previews in `reports/dry-run/%s/`, then run live." % day)
    if counts.get("new"):
        lines.append("- %d qualified contacts are waiting for the next send window." % counts["new"])
    if needs:
        lines.append("- %d discovered companies still have no public business email." % len(needs))
    lines.append("- Reply checks and follow-ups continue automatically on the next run.")
    lines.append("")
    return "\n".join(lines)


def send_owner_digest(cfg: Dict[str, Any], report_text: str, stats: Dict[str, Any],
                      contacts: List[Dict[str, str]]) -> None:
    reporting = cfg.get("reporting", {})
    if not reporting.get("email_owner", False):
        return
    settings = smtp_settings(cfg)
    if not settings:
        return
    owner = str(reporting.get("owner_email") or cfg["sender"].get("owner_email") or "").strip()
    if not owner:
        return
    booked = [row for row in contacts if row.get("stage") == "booked"]
    engaged = [row for row in contacts if row.get("stage") in ("booking_offered", "interested")]
    subject = "Outreach %s: %d sent, %d replies, %d booked" % (
        today_iso(), stats.get("contacted", 0) + stats.get("followed_up", 0),
        stats.get("interested", 0), len(booked))
    body = report_text
    if engaged:
        body += "\n\nWarm replies waiting on a call:\n" + "\n".join(
            "- %s <%s>" % (row.get("company"), row.get("email")) for row in engaged[:10])
    message = EmailMessage()
    message["From"] = formataddr((settings["from_name"], settings["from_email"]))
    message["To"] = owner
    message["Subject"] = subject
    message["Date"] = formatdate(localtime=True)
    message["Message-ID"] = make_msgid(domain=settings["from_email"].split("@")[-1])
    message.set_content(body)
    try:
        smtp_send(cfg, message, owner)
        log("owner digest sent to %s" % owner)
    except Exception as exc:
        log("owner digest failed: %s" % exc, "warn")


# --------------------------------------------------------------------------- #
# Run / check / selftest
# --------------------------------------------------------------------------- #

def save_data(contacts: List[Dict[str, str]], needs: List[Dict[str, str]],
              state: Dict[str, Any]) -> None:
    write_csv(CONTACTS_PATH, CONTACT_FIELDS, contacts)
    write_csv(NEEDS_PATH, NEED_FIELDS, needs)
    state["last_run"] = now_iso()
    save_json(STATE_PATH, state)


def run(args: argparse.Namespace) -> int:
    load_env_file()
    started = dt.datetime.now(IST)
    cfg = load_config()
    templates = load_templates()
    state = load_state()
    contacts = read_csv(CONTACTS_PATH, CONTACT_FIELDS)
    needs = read_csv(NEEDS_PATH, NEED_FIELDS)
    stats = new_stats()
    settings = smtp_settings(cfg)
    offline = bool(args.offline)
    creds_missing = settings is None
    dry = bool(args.dry_run) or env_true("DRY_RUN") or offline or creds_missing
    can_send = (not dry) and bool(cfg["sending"].get("enabled", True))
    if creds_missing:
        stats["warnings"].append("SMTP credentials absent: running as a dry run")

    log("run start - mode=%s offline=%s" % ("dry run" if dry else "live", offline))
    ingest_seeds(cfg, contacts, needs, stats)

    if not offline:
        process_replies(cfg, templates, state, contacts, stats, dry)

    if not offline and not args.no_discover:
        try:
            discover(cfg, contacts, needs, stats, state)
        except SetupError as exc:
            stats["warnings"].append(str(exc))
        except Exception as exc:
            stats["errors"].append("discovery: %s" % exc)

    if not offline:
        try:
            enrich_pending(cfg, needs, contacts, stats)
        except Exception as exc:
            stats["errors"].append("research stop: %s" % exc)
            log("research stopped: %s" % exc, "error")

    if can_send and not (getattr(args, "ignore_window", False) or within_send_window(cfg)):
        stats["warnings"].append("outside the send window; emails deferred")
        can_send = False
    if can_send:
        planned = [row for row in contacts if row.get("stage") == "new"
                   and to_int(row.get("score"), 0) >= to_int(cfg["sending"].get("min_score"), 45)]
        stats["planned_contacts"] = planned[:10]
        try:
            plan_outreach(cfg, templates, state, contacts, stats, False, args.limit)
        except SetupError as exc:
            stats["warnings"].append(str(exc))
    elif dry:
        plan_outreach(cfg, templates, state, contacts, stats, True, args.limit)

    if not dry:
        cutoff = (dt.datetime.now(IST).date() - dt.timedelta(days=60)).isoformat()
        state["sent"] = {day: count for day, count in state.get("sent", {}).items()
                         if day >= cutoff}
        save_data(contacts, needs, state)
    report_text = render_report(cfg, stats, contacts, needs, state, dry, started)
    REPORT_DIR.mkdir(parents=True, exist_ok=True)
    filename = "%s%s.md" % (today_iso(), "-dry-run" if dry else "")
    (REPORT_DIR / filename).write_text(report_text, encoding="utf-8")
    log("report written to reports/%s" % filename)
    write_dashboard_snapshot()

    if not dry:
        send_owner_digest(cfg, report_text, stats, contacts)
        runs = state.setdefault("runs", [])
        runs.append({"at": now_iso(), "mode": "live",
                     "counts": {k: v for k, v in stats.items()
                                if isinstance(v, int)},
                     "errors": stats["errors"][:10]})
        state["runs"] = runs[-120:]
        save_json(STATE_PATH, state)

    if dry:
        log("done: %d discovered, %d researched, %d prepared (dry run), %d need you" % (
            stats["discovered"], stats["enriched"], len(stats["outbox"]), stats["unclear"]))
    else:
        log("done: %d discovered, %d researched, %d emailed, %d booked, %d need you" % (
            stats["discovered"], stats["enriched"],
            stats["contacted"] + stats["followed_up"], stats["booked"], stats["unclear"]))
    for warning in stats["warnings"]:
        log(warning, "warn")
    for error in stats["errors"][:10]:
        log(error, "error")
    return 0


def write_dashboard_snapshot() -> None:
    """Write reports/dashboard.html so the same view works without a server."""
    try:
        import dashboard  # local module, standard library only
        path = dashboard.export_html(REPORT_DIR / "dashboard.html")
        log("dashboard written to %s" % path.relative_to(ROOT))
    except Exception as exc:
        log("dashboard snapshot skipped: %s" % exc, "warn")


def verify_send(cfg: Dict[str, Any], timeout: int = 90) -> int:
    """Send one real email to the mailbox itself and read it back over IMAP."""
    settings = smtp_settings(cfg)
    imap = imap_settings(cfg)
    if not settings or not imap:
        print("  send:    skipped - SMTP and IMAP must both be configured")
        return 1
    recipient = str(settings["from_email"])
    token = "selfcheck-%s" % dt.datetime.now(dt.timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    subject = "Prescrivio agent delivery test %s" % token
    body = (
        "This is an automated delivery test from your outreach agent.\n\n"
        "If you are reading this in the inbox of %s, SMTP sending works and\n"
        "the mailbox receives mail. Nothing was sent to a prospect.\n\n"
        "Reference: %s\n" % (recipient, token)
    )
    row = {"email": recipient, "contact_name": "", "company": "Prescrivio"}
    message = build_message(cfg, row, subject, body)
    message["X-Outreach-Test"] = token
    try:
        smtp_send(cfg, message, recipient)
    except Exception as exc:
        print("  send:    failed - %s" % exc)
        return 1
    print("  send:    sent to %s, waiting up to %ds for delivery" % (recipient, timeout))
    deadline = dt.datetime.now() + dt.timedelta(seconds=timeout)
    connection = None
    try:
        connection = imap_connect(imap)
        connection.login(imap["username"], imap["password"])
        connection.select("INBOX")
        while dt.datetime.now() < deadline:
            status, data = connection.search(None, "SUBJECT", '"%s"' % subject)
            numbers = (data[0] or b"").split() if status == "OK" else []
            if numbers:
                status, parts = connection.fetch(numbers[-1], "(RFC822)")
                if status == "OK" and parts and isinstance(parts[0], tuple):
                    received = message_from_bytes(parts[0][1])
                    if (token in str(received.get("X-Outreach-Test", ""))
                            or token in message_text(received)):
                        print("  inbox:   received and matched (subject, body, header)")
                        return 0
            time.sleep(5)
        print("  inbox:   not received within %ds - check Gmail filters or IMAP access" % timeout)
        return 1
    except Exception as exc:
        print("  inbox:   read failed - %s" % exc)
        return 1
    finally:
        if connection is not None:
            try:
                connection.logout()
            except Exception:
                pass


def verify(send_test: bool = False) -> int:
    """Check SMTP and IMAP logins, optionally with one test email to ourselves."""
    load_env_file()
    cfg = load_config()
    print("Mailbox check for %s" % cfg["sender"].get("email", ""))
    failures = 0
    settings = smtp_settings(cfg)
    if not settings:
        print("  SMTP:    not configured - add SMTP_PASSWORD (Gmail app password)")
        failures += 1
    else:
        try:
            context = ssl.create_default_context()
            if settings["port"] == 465:
                server: Any = smtplib.SMTP_SSL(settings["host"], settings["port"],
                                              context=context, timeout=25)
            else:
                server = smtplib.SMTP(settings["host"], settings["port"], timeout=25)
                server.starttls(context=context)
            server.login(settings["username"], settings["password"])
            server.quit()
            print("  SMTP:    login ok (%s:%d as %s)" % (
                settings["host"], settings["port"], settings["username"]))
        except Exception as exc:
            print("  SMTP:    login failed - %s" % exc)
            failures += 1
    imap = imap_settings(cfg)
    if not imap:
        print("  IMAP:    not configured - add IMAP_HOST / IMAP_PASSWORD")
        failures += 1
    else:
        try:
            connection = imap_connect(imap)
            connection.login(imap["username"], imap["password"])
            connection.select("INBOX")
            connection.logout()
            print("  IMAP:    login ok (%s:%d as %s)" % (
                imap["host"], imap["port"], imap["username"]))
        except Exception as exc:
            print("  IMAP:    login failed - %s" % exc)
            failures += 1
    print("  booking: %s" % (booking_url(cfg) or "no scheduler link (slots + invite)"))
    print("  search:  %s" % search_status(cfg))
    if send_test:
        if failures:
            print("  send:    skipped - fix the login lines above first")
        else:
            failures += verify_send(cfg)
    if failures:
        print("Result:    not ready - fix the lines above")
        return 1
    print("Result:    ready - the agent can send and read replies")
    return 0


def check(strict: bool = False) -> int:
    load_env_file()
    problems: List[str] = []
    warnings: List[str] = []
    try:
        cfg = load_config()
    except ConfigError as exc:
        print("configuration error: %s" % exc)
        return 1
    try:
        templates = load_templates()
    except ConfigError as exc:
        print("template error: %s" % exc)
        return 1
    contacts = read_csv(CONTACTS_PATH, CONTACT_FIELDS)
    needs = read_csv(NEEDS_PATH, NEED_FIELDS)
    state = load_state()
    settings = smtp_settings(cfg)

    print("Prescrivio outreach agent - readiness check")
    print("  config:    ok")
    print("  sender:    %s" % cfg["sender"].get("email", ""))
    print("  templates: %s" % ", ".join(
        "%s=%d" % (name, len(block.get("variants", [])))
        for name, block in templates["sequences"].items()))
    print("  data:      %d contacts, %d awaiting contact, %d suppressed" % (
        len(contacts), len(needs), len(state.get("suppression", []))))
    print("  queries:   %d configured, %d per run" % (
        len(cfg["discovery"].get("queries", [])),
        to_int(cfg["discovery"].get("queries_per_run"), 6)))
    trials = cfg["discovery"].get("clinicaltrials") or {}
    if trials.get("enabled"):
        print("  trials:    clinicaltrials.gov - %d conditions, %d sponsors/run" % (
            len(trials.get("conditions") or []),
            to_int(trials.get("max_sponsors_per_run"), 6)))
    print("  limits:    %d emails/day, min score %s" % (
        to_int(cfg["sending"].get("daily_limit"), 15),
        cfg["sending"].get("min_score") or cfg["targeting"].get("min_score")))
    print("  booking:   %s" % (booking_url(cfg) or "no scheduler link (slots + calendar invite)"))

    if settings:
        print("  SMTP:      %s:%d as %s" % (settings["host"], settings["port"], settings["username"]))
    else:
        warnings.append("SMTP credentials absent: runs will only render previews")
        print("  SMTP:      not configured")
    if imap_settings(cfg):
        print("  IMAP:      configured - replies will be read")
    else:
        warnings.append("IMAP credentials absent: replies will not be checked")
        print("  IMAP:      not configured")
    provider = str(cfg["discovery"].get("provider", "")).strip().lower()
    if cfg.get("_search_key") or provider in ("duckduckgo", "ddg", "free"):
        print("  search:    %s configured" % (provider or "duckduckgo"))
    else:
        warnings.append("no search API key: new companies will not be discovered")
        print("  search:    no API key")

    unknown = set()
    for block in templates["sequences"].values():
        for variant in block.get("variants", []):
            for field in ("subject", "body"):
                unknown |= set(PLACEHOLDER_RE.findall(variant.get(field, "")))
    unknown |= set(PLACEHOLDER_RE.findall(templates.get("signature", {}).get("text", "")))
    unknown -= KNOWN_PLACEHOLDERS
    if unknown:
        problems.append("unknown template placeholders: %s" % ", ".join(sorted(unknown)))
        print("  templates: unknown placeholders %s" % ", ".join(sorted(unknown)))

    for warning in warnings:
        print("  note:      %s" % warning)
    for problem in problems:
        print("  problem:   %s" % problem)

    ready = not problems and settings is not None
    print("  ready:     %s" % ("yes - live email will be sent" if ready else "no - fix the notes above"))
    if strict and not ready:
        return 1
    return 1 if problems else 0


def selftest() -> int:
    load_env_file()
    cfg = load_config()
    templates = load_templates()
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / "contacts.csv"
        write_csv(path, CONTACT_FIELDS, [{"company": "Acme", "email": "a@acme.com"}])
        rows = read_csv(path, CONTACT_FIELDS)
        assert rows[0]["company"] == "Acme" and rows[0]["stage"] == "", "csv round trip"
    assert render("Hi {{company}}", {"company": "Acme"}) == "Hi Acme", "render"
    assert pick_email(["no-reply@acme.com", "info@acme.com"], "acme.com") == "info@acme.com", "pick email"
    assert domain_of("https://www.acme.co.uk/contact") == "acme.co.uk", "domain"
    assert classify_reply("Re: intro", "Yes, happy to talk next week", {}, "contacted") == "interested"
    assert classify_reply("Re: intro", "Please unsubscribe me", {}, "contacted") == "unsubscribe"
    assert classify_reply("Re: intro", "Not interested, thanks", {}, "contacted") == "declined"
    assert classify_reply("Automatic reply: away", "I am on annual leave", {}, "contacted") == "auto_reply"
    slots = proposed_slots(cfg, 2)
    assert slots, "slots"
    ics = build_ics(cfg, {"email": "a@acme.com", "company": "Acme"}, slots[0])
    assert "BEGIN:VEVENT" in ics and "DTSTART" in ics, "ics"
    row = {"email": "a@acme.com", "company": "Acme", "domain": "acme.com", "industry": "pharmaceutical",
           "contact_name": "", "country": "India", "notes": "", "stage": "new"}
    subject, body, variant = compose(cfg, templates, row, "initial")
    assert subject.strip() and "acme" not in subject.lower(), "compose subject"
    words = ["investor", "media"]
    assert is_role_inbox("investor_relations@acme.com", words), "role inbox"
    assert not is_role_inbox("info@acme.com", words), "role inbox false positive"
    signals = ["worldwide", "global leader"]
    assert looks_large("a worldwide leader in health", signals), "large company"
    assert not looks_large("we are a small unit", signals), "large company false positive"
    assert "{{" not in body and "{{" not in subject, "compose placeholders"
    print("self-test passed: csv, render, discovery helpers, reply classifier, ICS, compose (%s)" % variant)
    return 0


def main(argv: Optional[List[str]] = None) -> int:
    parser = argparse.ArgumentParser(description="Prescrivio outreach agent")
    sub = parser.add_subparsers(dest="command", required=True)
    run_parser = sub.add_parser("run", help="run the daily pipeline")
    run_parser.add_argument("--dry-run", action="store_true",
                            help="render emails to reports/dry-run and change no data")
    run_parser.add_argument("--offline", action="store_true", help="no network calls at all")
    run_parser.add_argument("--no-discover", action="store_true", help="skip new prospect search")
    run_parser.add_argument("--limit", type=int, default=None, help="override the daily send limit")
    run_parser.add_argument("--ignore-window", action="store_true",
                            help="send even outside the configured send window")
    check_parser = sub.add_parser("check", help="validate configuration and access")
    check_parser.add_argument("--strict", action="store_true", help="exit 1 when not ready to send")
    verify_parser = sub.add_parser("verify", help="test the SMTP and IMAP logins without sending")
    verify_parser.add_argument("--send", action="store_true",
                               help="also send one test email to the mailbox itself and read it back")
    sub.add_parser("selftest", help="smoke-test internal helpers")
    args = parser.parse_args(argv)
    try:
        if args.command == "run":
            return run(args)
        if args.command == "check":
            return check(args.strict)
        if args.command == "verify":
            return verify(args.send)
        if args.command == "selftest":
            return selftest()
    except ConfigError as exc:
        print("configuration error: %s" % exc, file=sys.stderr)
        return 1
    except SetupError as exc:
        print("setup error: %s" % exc, file=sys.stderr)
        return 1
    except KeyboardInterrupt:
        print("interrupted", file=sys.stderr)
        return 130
    except Exception:
        traceback.print_exc()
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
