#!/usr/bin/env python3
"""End-to-end simulation of the outreach agent with a fake mailbox.

Runs the real pipeline against a disposable copy of this folder:

    python3 simulate.py

Nothing is sent, no real data file is touched, no network call is made. The
script seeds six demo prospects, sends their intro emails through a captured
transport, drives replies (interested, confirmed, quoted signature, unsubscribe,
bounce, out-of-office), sends the booking email with a calendar invite, runs a
follow-up, and checks the dashboard and report. Exit code 0 means every check
passed.
"""

from __future__ import annotations

import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

SRC = Path(__file__).resolve().parent

SEEDS = [
    {"company": "Alpha Pharma", "domain": "alpha-pharma.example",
     "email": "info@alpha-pharma.example", "industry": "pharmaceutical", "country": "India"},
    {"company": "Beta Nutraceuticals", "domain": "beta-nutra.example",
     "email": "contact@beta-nutra.example", "industry": "nutraceutical", "country": "United States"},
    {"company": "Gamma Devices", "domain": "gamma-devices.example",
     "email": "quality@gamma-devices.example", "industry": "medical_device", "country": "Germany"},
    {"company": "Delta Foods", "domain": "delta-foods.example",
     "email": "info@delta-foods.example", "industry": "food_beverage", "country": "Australia"},
    {"company": "Epsilon Cosmetics", "domain": "epsilon-cosmetics.example",
     "email": "info@epsilon-cosmetics.example", "industry": "cosmetics", "country": "France"},
    {"company": "Zeta Agro", "domain": "zeta-agro.example",
     "email": "info@zeta-agro.example", "industry": "agrochemical", "country": "India"},
]

ALPHA = "info@alpha-pharma.example"
BETA = "contact@beta-nutra.example"
GAMMA = "quality@gamma-devices.example"
DELTA = "info@delta-foods.example"
EPSILON = "info@epsilon-cosmetics.example"
ZETA = "info@zeta-agro.example"


def run_demo_flow() -> int:
    import datetime as dt
    import json
    import threading
    import urllib.error
    import urllib.request

    import agent
    import dashboard

    failures = []
    sent = []
    replies = []

    def check(label: str, condition: bool, detail: object = "") -> None:
        if condition:
            print("  PASS  " + label)
        else:
            print("  FAIL  " + label + ("  -> " + str(detail) if detail != "" else ""))
            failures.append(label)

    def fake_send(cfg, message, recipient):
        sent.append({"to": recipient, "subject": str(message["Subject"]),
                     "raw": message.as_string(),
                     "at": dt.datetime.now()})
        return str(message["Message-ID"])

    def fake_fetch(cfg, since, contacts, max_messages):
        by_email = {row["email"]: row for row in contacts}
        out = []
        for index, spec in enumerate(replies):
            out.append({
                "number": str(index).encode(),
                "message_id": spec["id"],
                "from": spec["from"],
                "subject": spec.get("subject", "Re: introduction"),
                "date": "today",
                "headers": {"auto-submitted": spec.get("auto", ""), "in-reply-to": ""},
                "body": spec["body"],
                "contact": by_email.get(spec["from"]),
                "is_bounce": spec.get("bounce", False),
            })
        return out

    agent.load_env_file = lambda: None
    agent.within_send_window = lambda cfg: True
    agent.time.sleep = lambda seconds: None
    agent.smtp_send = fake_send
    agent.fetch_candidate_messages = fake_fetch
    owner_digest = agent.send_owner_digest
    agent.send_owner_digest = lambda *args, **kwargs: None

    config = json.loads(agent.CONFIG_PATH.read_text())
    # The demo seeds cover every industry to exercise the template variants, so the
    # small-pharma qualification gate is switched off here and tested separately.
    config["targeting"]["require_focus_industry"] = False
    config["targeting"]["require_size_signal"] = False
    config["discovery"]["seed_contacts"] = SEEDS
    config["discovery"]["seed_domains"] = []
    agent.CONFIG_PATH.write_text(json.dumps(config, indent=2))
    agent.write_csv(agent.CONTACTS_PATH, agent.CONTACT_FIELDS, [])
    agent.write_csv(agent.NEEDS_PATH, agent.NEED_FIELDS, [])
    agent.save_json(agent.STATE_PATH, agent.state_default())

    today = dt.datetime.now(agent.IST).date()

    def run():
        code = agent.main(["run", "--no-discover"])
        assert code == 0, "pipeline exited %d" % code
        return agent.read_csv(agent.CONTACTS_PATH, agent.CONTACT_FIELDS)

    def find(rows, email):
        return next(row for row in rows if row["email"] == email)

    def sent_to(email):
        return [item for item in sent if item["to"] == email]

    print("1. first run: serve seeds, qualify and send")
    rows = run()
    check("six seeds became contacts", len(rows) == 6, len(rows))
    check("every contact was emailed", all(row["stage"] == "contacted" for row in rows),
          sorted({row["stage"] for row in rows}))
    check("six intro emails", len(sent) == 6, len(sent))
    check("pharmaceutical variant", find(rows, ALPHA)["last_template"].startswith("pharma-"),
          find(rows, ALPHA)["last_template"])
    check("nutraceutical variant", find(rows, BETA)["last_template"] == "nutra-claims",
          find(rows, BETA)["last_template"])
    check("medical device variant", find(rows, GAMMA)["last_template"] == "device-change",
          find(rows, GAMMA)["last_template"])
    check("unsubscribe header", "List-Unsubscribe" in sent_to(ALPHA)[0]["raw"])
    check("follow-up scheduled in 3 days",
          find(rows, ALPHA)["next_followup_at"] == (today + dt.timedelta(days=3)).isoformat(),
          find(rows, ALPHA)["next_followup_at"])

    print("2. interested reply -> booking email")
    replies = [{
        "id": "<reply-alpha-1@example>", "from": ALPHA,
        "body": "Hi, yes - happy to talk. Next week works well.\n\n"
                "On Fri, 28 Nov 2026, Prescrivio wrote:\n"
                "> If this is not relevant, reply \"unsubscribe\" and I will not contact you again.",
    }]
    rows = run()
    alpha = find(rows, ALPHA)
    check("stage booking_offered", alpha["stage"] == "booking_offered", alpha["stage"])
    check("booking flag persisted", alpha["booking_sent"] == "1", alpha["booking_sent"])
    check("booking email sent", len(sent_to(ALPHA)) == 2, len(sent_to(ALPHA)))
    if len(sent_to(ALPHA)) >= 2:
        check("calendar invite attached", "prescrivio-intro-call.ics" in sent_to(ALPHA)[1]["raw"])
        check("booking email is multipart", "multipart/mixed" in sent_to(ALPHA)[1]["raw"].lower())
        check("thread subject kept", sent_to(ALPHA)[1]["subject"].startswith("Re:"))
    check("no stray follow-up after booking", alpha["next_followup_at"] == "",
          alpha["next_followup_at"])

    print("3. confirmation -> booked")
    replies = [{"id": "<reply-alpha-2@example>", "from": ALPHA,
                "body": "Confirmed - see you Tuesday at 11. Thanks!"}]
    rows = run()
    alpha = find(rows, ALPHA)
    check("stage booked", alpha["stage"] == "booked", alpha["stage"])
    check("booked date recorded", alpha["booked_at"] == today.isoformat(), alpha["booked_at"])
    booked_report = (agent.REPORT_DIR / (today.isoformat() + ".md")).read_text()
    check("report lists the booked call", "Intro calls booked" in booked_report)
    check("report counts the reply", "| Replies received | 1 |" in booked_report)

    print("4. positive reply quoting our unsubscribe signature")
    replies = [{
        "id": "<reply-beta-1@example>", "from": BETA,
        "body": "Yes, let's set up a call this week.\n\nBest,\nBeta team\n\n"
                "On Fri, 28 Nov 2026 at 10:00, Prescrivio wrote:\n"
                "> If this is not relevant, reply \"unsubscribe\" and I will not contact you again.\n"
                "> prescriviosolutions@gmail.com | +91 82642 09581",
    }]
    rows = run()
    beta = find(rows, BETA)
    check("quoted signature is not an unsubscribe", beta["stage"] == "booking_offered", beta["stage"])
    check("beta got the booking email", len(sent_to(BETA)) == 2, len(sent_to(BETA)))

    print("5. unsubscribe")
    replies = [{"id": "<reply-gamma-1@example>", "from": GAMMA,
                "body": "Please unsubscribe me from this list."}]
    rows = run()
    gamma = find(rows, GAMMA)
    state = json.loads(agent.STATE_PATH.read_text())
    check("stage unsubscribed", gamma["stage"] == "unsubscribed", gamma["stage"])
    check("suppression recorded", any(item["email"] == GAMMA for item in state["suppression"]))
    rows = agent.read_csv(agent.CONTACTS_PATH, agent.CONTACT_FIELDS)
    find(rows, GAMMA)["next_followup_at"] = today.isoformat()
    agent.write_csv(agent.CONTACTS_PATH, agent.CONTACT_FIELDS, rows)
    replies = []
    before = len(sent_to(GAMMA))
    run()
    check("suppressed contact gets no follow-up", len(sent_to(GAMMA)) == before,
          len(sent_to(GAMMA)) - before)

    print("6. bounce")
    replies = [{
        "id": "<reply-bounce-1@example>", "from": "mailer-daemon@googlemail.com", "bounce": True,
        "subject": "Delivery Status Notification (Failure)",
        "body": "Your message to info@delta-foods.example could not be delivered. Address not found.",
    }]
    rows = run()
    delta = find(rows, DELTA)
    state = json.loads(agent.STATE_PATH.read_text())
    check("bounce marks the contact", delta["stage"] == "bounced", delta["stage"])
    check("bounce suppressed", any(item["email"] == DELTA for item in state["suppression"]))

    print("7. out-of-office auto-reply")
    replies = [{"id": "<reply-ooo-1@example>", "from": EPSILON, "auto": "auto-replied",
                "subject": "Automatic reply: Out of office",
                "body": "I am out of office until Monday with limited access to email."}]
    rows = run()
    epsilon = find(rows, EPSILON)
    check("auto-reply keeps the stage", epsilon["stage"] == "contacted", epsilon["stage"])
    check("auto-reply is not a real reply", epsilon["reply_at"] == "", epsilon["reply_at"])
    check("follow-up pushed 5 days",
          epsilon["next_followup_at"] == (today + dt.timedelta(days=5)).isoformat(),
          epsilon["next_followup_at"])

    print("8. follow-up due")
    rows = agent.read_csv(agent.CONTACTS_PATH, agent.CONTACT_FIELDS)
    find(rows, ZETA)["next_followup_at"] = today.isoformat()
    agent.write_csv(agent.CONTACTS_PATH, agent.CONTACT_FIELDS, rows)
    replies = []
    before = len(sent)
    rows = run()
    zeta = find(rows, ZETA)
    check("one follow-up sent", len(sent) == before + 1, len(sent) - before)
    if sent_to(ZETA):
        check("follow-up stays in the thread", sent_to(ZETA)[-1]["subject"].startswith("Re: "),
              sent_to(ZETA)[-1]["subject"])
        check("follow-up is attached to the intro thread",
              "In-Reply-To" in sent_to(ZETA)[-1]["raw"],
              sent_to(ZETA)[-1]["raw"][:400])
    check("emails_sent incremented", zeta["emails_sent"] == "2", zeta["emails_sent"])
    check("second follow-up in 5 days",
          zeta["next_followup_at"] == (today + dt.timedelta(days=5)).isoformat(),
          zeta["next_followup_at"])

    print("9. rerun is idempotent")
    before = len(sent)
    run()
    check("no duplicate sends", len(sent) == before, len(sent) - before)

    print("10. research helpers on a fixture page")
    fixture = ("<html><head><title>Nova Pharma | Formulation and stability</title>"
               "<meta name='description' content='Formulation development, stability studies and "
               "analytical method validation for pharmaceutical companies.'>"
               "<meta property='og:site_name' content='Nova Pharma'></head><body>"
               "<p>Our R&D team supports formulation development and stability studies.</p>"
               "<a href='mailto:info@novapharma.example'>Contact us</a>"
               "<p>careers@novapharma.example</p></body></html>")
    text = agent.page_text(fixture)
    emails = agent.extract_emails(fixture, text)
    check("email extracted", "info@novapharma.example" in emails, emails)
    check("business inbox preferred",
          agent.pick_email(emails, "novapharma.example") == "info@novapharma.example")
    profile = agent.build_profile(config, {
        "domain": "novapharma.example",
        "title": agent.page_title(fixture),
        "description": agent.meta_content(fixture, "description"),
        "site_name": agent.meta_content(fixture, "og:site_name"),
        "text": text, "emails": emails, "pages": 2,
    }, "fixture")
    check("industry detected", profile["industry"] == "pharmaceutical", profile["industry"])
    check("score clears the threshold", int(profile["score"]) >= 45, profile["score"])
    check("company name from og:site_name", profile["company"] == "Nova Pharma", profile["company"])

    print("11. reply trimming")
    quoted = ("Yes, interested.\n\nOn Fri, 28 Nov 2026 at 10:00, Prescrivio wrote:\n"
              "> If this is not relevant, reply \"unsubscribe\" and I will not contact you again.")
    check("quoted block removed", "unsubscribe" not in agent.trim_reply(quoted).lower())
    check("classifier sees interested",
          agent.classify_reply("Re: intro", agent.trim_reply(quoted), {}, "contacted") == "interested")

    print("12. booking compose with a scheduler link")
    booking_row = {"email": "x@acme.example", "company": "Acme", "domain": "acme.example",
                   "industry": "pharmaceutical", "last_subject": "Acme - capacity",
                   "contact_name": "", "stage": "interested"}
    linked_cfg = json.loads(json.dumps(config))
    linked_cfg["booking"]["url"] = "https://cal.com/prescrivio/intro"
    subject, body, variant = agent.compose(linked_cfg, agent.load_templates(), booking_row, "booking")
    check("scheduler link included", "cal.com/prescrivio/intro" in body)
    check("no unresolved placeholders", "{{" not in body and "{{" not in subject)

    print("13. owner digest")
    digest_sent = []
    original_send = agent.smtp_send
    agent.smtp_send = lambda cfg, message, recipient: (digest_sent.append(recipient), "id")[1]
    owner_digest(agent.load_config(), "daily report body", {"contacted": 3}, [])
    agent.smtp_send = original_send
    check("digest goes to the owner", digest_sent == ["prescriviosolutions@gmail.com"],
          digest_sent)

    print("14. dashboard reflects the run")
    real = dashboard.load_inputs()
    summary = dashboard.summary(real)
    check("booked count", summary["booked"] == 1, summary["booked"])
    check("replies exclude auto-replies", summary["replies"] == 3, summary["replies"])
    check("suppressions shown", summary["suppressed"] == 2, summary["suppressed"])
    page = dashboard.render(real)
    check("dashboard renders the booked call", "alpha-pharma.example" in page)
    check("dashboard has no raw placeholders", "{{" not in page and "None" not in page)

    server = dashboard.ThreadingHTTPServer(("127.0.0.1", 0), dashboard.Handler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        base = "http://127.0.0.1:%d" % port
        root = urllib.request.urlopen(base + "/", timeout=10)
        check("live dashboard 200", root.status == 200)
        check("live dashboard content", b"Pipeline overview" in root.read())
        api = json.loads(urllib.request.urlopen(base + "/api/data", timeout=10).read())
        check("api returns contacts", len(api["contacts"]) == 6, len(api["contacts"]))
        report_name = sorted(p.name for p in dashboard.REPORT_DIR.glob("*.md"))[-1]
        check("report route 200",
              urllib.request.urlopen(base + "/report/" + report_name, timeout=10).status == 200)
        try:
            urllib.request.urlopen(base + "/report/missing.md", timeout=10)
            missing_blocked = False
        except urllib.error.HTTPError as exc:
            missing_blocked = exc.code == 404
        check("unknown report is 404", missing_blocked)
    finally:
        server.shutdown()
        server.server_close()

    print("15. demo dashboard data")
    demo = dashboard.render(dashboard.load_inputs(demo=True))
    check("demo banner present", "Sample data for design review" in demo)
    check("demo shows a booked call", "NovaCure Pharmaceuticals" in demo)
    check("demo has no placeholders", "{{" not in demo and "None" not in demo)

    print("16. small-pharma targeting gate")

    def prospect(domain, industry, notes, score="80"):
        return {"id": "PSC-" + domain, "company": domain.split(".")[0].title(),
                "domain": domain, "website": "https://" + domain, "industry": industry,
                "country": "India", "contact_name": "", "contact_title": "",
                "email": "info@" + domain, "email_status": "public", "source": "simulate",
                "discovered_at": today.isoformat(), "score": score, "stage": "new",
                "last_contact_at": "", "next_followup_at": "", "emails_sent": "0",
                "last_template": "", "last_subject": "", "reply_at": "",
                "reply_type": "", "booked_at": "", "notes": notes}

    gate_cfg = json.loads(json.dumps(config))
    gate_cfg["targeting"]["require_focus_industry"] = True
    gate_cfg["targeting"]["require_size_signal"] = True
    gate_rows = [
        prospect("small-pharma.example", "pharmaceutical",
                 "size: startup | about: A virtual pharmaceutical company developing niche "
                 "injectables. | signals: partnership, formulation"),
        prospect("leadgen.example", "other",
                 "size: startup | about: Find verified business emails at scale. | signals: partnership"),
        prospect("big-pharma.example", "pharmaceutical",
                 "about: A global pharmaceutical company with 40,000 employees."),
    ]
    gate_before = len(sent)
    agent.plan_outreach(gate_cfg, agent.load_templates(), agent.state_default(), gate_rows,
                        agent.new_stats(), False, 10)
    gate_sent = [item["to"] for item in sent[gate_before:]]
    check("only the small pharma unit is mailed",
          gate_sent == ["info@small-pharma.example"], gate_sent)
    check("off-target prospect left untouched", gate_rows[1]["stage"] == "new", gate_rows[1]["stage"])
    check("no-size prospect left untouched", gate_rows[2]["stage"] == "new", gate_rows[2]["stage"])
    check("third-person 'startups' is not a size signal",
          agent.self_described_hits("We provide testing services for startups and emerging biotechs.",
                                    ["startup", "emerging", "small team"]) == [])
    check("self-description counts as a size signal",
          agent.self_described_hits("We are a small team building niche injectables.",
                                    ["small team"]) == ["small team"])

    print("17. cold-email copy rules")

    copy_row = {"email": "copy@example.com", "company": "Example Pharma",
                "domain": "example-pharma.example", "industry": "pharmaceutical",
                "contact_name": "Dana", "country": "Germany",
                "last_subject": "is your analytical queue backing up?",
                "stage": "new",
                "notes": "size: small team | about: A small team developing niche injectables. | "
                         "signals: tech transfer, stability"}
    copy_ctx = agent.build_context(config, copy_row)

    def prose_and_sentences(text):
        prose = re.sub(r"\s+", " ", text.split("Best regards")[0]).strip()
        prose = re.sub(r"^Hi [^,]+,?\s*", "", prose).strip()
        parts = [part for part in re.split(r"(?<=[.!?])\s+", prose) if re.search(r"[A-Za-z]", part)]
        return prose, parts

    spam_words = ("free", "guarantee", "risk-free", "act now", "limited time", "100%",
                  "$$", "click here", "urgent", "no cost", "winner", "cheap")
    for variant in agent.load_templates()["sequences"]["initial"]["variants"]:
        subject = agent.render(variant["subject"], copy_ctx)
        body = agent.render(variant["body"], copy_ctx)
        prose, parts = prose_and_sentences(body)
        average = sum(len(part.split()) for part in parts) / max(1, len(parts))
        check("%s: subject is a short question" % variant["id"],
              subject.endswith("?") and len(subject.split()) <= 7, subject)
        check("%s: subject avoids the company name" % variant["id"],
              "example pharma" not in subject.lower(), subject)
        check("%s: opens with a question" % variant["id"],
              bool(parts) and parts[0].endswith("?"), parts[:1])
        check("%s: six sentences or fewer" % variant["id"], len(parts) <= 6, len(parts))
        check("%s: short sentences" % variant["id"],
              max(len(part.split()) for part in parts) <= 26, max(len(part.split()) for part in parts))
        check("%s: ends on the call to action" % variant["id"],
              len(parts) >= 2 and parts[-2].endswith("?"), parts[-2:])
        check("%s: no link in the first email" % variant["id"],
              "http" not in prose.lower() and "@" not in prose, prose[:200])
        check("%s: no spam wording" % variant["id"],
              not any(word in prose.lower() for word in spam_words), prose[:200])
        check("%s: no unresolved placeholders" % variant["id"], "{{" not in body + subject)

    linked_subject, linked_body, _ = agent.compose(linked_cfg, agent.load_templates(),
                                                   copy_row, "initial")
    check("intro stays link-free when a scheduler is configured",
          "http" not in linked_body.split("Best regards")[0].lower(), linked_body[:300])

    followups = agent.load_config()["sending"]["followups"]
    check("three-email sequence", len(followups) == 2, len(followups))
    check("follow-ups spaced two to five days",
          all(2 <= int(step.get("after_days", 0)) <= 5 for step in followups),
          [step.get("after_days") for step in followups])
    for sequence in ("followup_1", "followup_2"):
        subject, body, _ = agent.compose(config, agent.load_templates(), copy_row, sequence)
        prose, parts = prose_and_sentences(body)
        check("%s: short bump" % sequence, len(parts) <= 4, len(parts))
        check("%s: stays in the thread" % sequence, subject.startswith("Re: "), subject)
        check("%s: no link" % sequence, "http" not in prose.lower(), prose[:200])

    booking_subject, booking_body, _ = agent.compose(linked_cfg, agent.load_templates(),
                                                     copy_row, "booking")
    check("booking email offers windows and a link",
          "Two 30-minute windows" in booking_body and "cal.com/prescrivio/intro" in booking_body)
    check("booking email asks for a reply",
          "Reply with whichever suits" in booking_body and "Reply with" in booking_body)

    print("")
    if failures:
        print("FAILED %d check(s): %s" % (len(failures), "; ".join(failures)))
        return 1
    print("ALL CHECKS PASSED - pipeline, replies, booking, reports and dashboard behave")
    return 0


def main() -> int:
    if os.environ.get("PSC_SIMULATE_CHILD") == "1":
        return run_demo_flow()
    with tempfile.TemporaryDirectory(prefix="psc-simulate-") as tmp:
        target = Path(tmp) / "outreach"
        shutil.copytree(
            SRC, target,
            ignore=shutil.ignore_patterns("__pycache__", "*.pyc", ".env", "data", "reports"),
        )
        (target / "data").mkdir()
        (target / "reports").mkdir()
        env = dict(os.environ)
        env.pop("SENDING_DISABLED", None)
        env["PSC_SIMULATE_CHILD"] = "1"
        env["SMTP_PASSWORD"] = "simulation-placeholder"
        env["SMTP_HOST"] = "smtp.gmail.com"
        env["SMTP_USERNAME"] = "prescriviosolutions@gmail.com"
        print("Simulating the outreach agent in %s (nothing is sent)\n" % target)
        result = subprocess.run([sys.executable, str(target / "simulate.py")],
                                cwd=str(target), env=env)
        return result.returncode


if __name__ == "__main__":
    raise SystemExit(main())
