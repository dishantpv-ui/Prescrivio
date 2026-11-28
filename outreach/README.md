# Prescrivio outreach agent

A self-contained agent that finds prospective clients, researches them, writes to them from
the company mailbox, follows up, and books introductory calls. It runs once a day from GitHub
Actions and needs no server. You attend the intro calls; the rest is automatic.

Standard library only - Python 3.9+, no packages to install.

## What happens on each daily run

1. **Read replies.** Opens the mailbox over IMAP, classifies every reply and updates the CRM.
   Positive replies get booking options immediately (with a calendar invite attached when no
   scheduler link is configured). "Unsubscribe", "not interested" and bounces are suppressed.
2. **Discover.** Runs the search queries in `config.json` through the configured search API and
   adds new company domains to `data/needs_contact.csv`.
3. **Research.** Fetches each company's public home, contact and about pages, extracts a public
   business inbox, detects the sector, country and buying signals, and scores the company
   against the ideal-client profile.
4. **Qualify.** Companies at or above `sending.min_score` become contacts in `data/contacts.csv`.
   Companies with no public email stay in `data/needs_contact.csv` with a suggested next step.
5. **Send.** Mails the best-matching first-email variant, up to `sending.daily_limit` per day,
   one contact per company. Schedules follow-ups for day 4 and day 11; stops on any reply.
6. **Report.** Writes `reports/YYYY-MM-DD.md`, refreshes the dashboard snapshot at
   `reports/dashboard.html`, and emails you a digest with what was sent, every warm reply, and
   every call already booked.

Anything the agent cannot answer (a technical question, a referral, a procurement process) is
listed under **Needs your attention** in the report and the digest. It never invents an answer.

## One-time setup (about 15 minutes)

### 1. The official mailbox

The agent is already pointed at **prescriviosolutions@gmail.com** (`sender.email` in
`config.json`, with Gmail's SMTP and IMAP hosts). All that is missing is a **16-character App
password** - Google does not accept the normal account password for mail clients:

1. Sign in to `prescriviosolutions@gmail.com`.
2. Google Account -> **Security** -> turn on **2-Step Verification** if it is off.
3. Security -> **App passwords** -> create one named `Prescrivio outreach`.
4. Run `python3 set_password.py` and paste the 16 characters at the hidden prompt. It writes
   `SMTP_PASSWORD=...` into `outreach/.env` (gitignored, readable only by you) and never echoes
   the value. Editing the same line by hand works too. For the daily GitHub run, add the same
   value as the `SMTP_PASSWORD` secret (and `IMAP_PASSWORD`, or leave it empty - IMAP reuses
   the SMTP password).
5. Run `python3 agent.py verify`. It logs in to SMTP and IMAP and sends nothing.
6. Run `python3 agent.py verify --send`. It sends **one** test email to the mailbox itself
   (no prospect) and reads it back over IMAP - the full send/receive loop in one command.

If you later move to `info@prescriviosolutions.com` on Google Workspace, set `FROM_EMAIL`
there and add it as a Send-As alias; the Gmail hosts stay the same.

| Mailbox | SMTP_HOST | SMTP_PORT | IMAP_HOST | Notes |
| --- | --- | --- | --- | --- |
| Google Workspace (`info@yourdomain.com`) | `smtp.gmail.com` | `465` | `imap.gmail.com` | 2-Step Verification on, then an **App password**. Add `info@` as a Send-As alias in Gmail if you sign in as another account. |
| Gmail only (`you@gmail.com`) | `smtp.gmail.com` | `465` | `imap.gmail.com` | App password, same as above. |
| Zoho Mail | `smtp.zoho.com` (or `.in`) | `465` | `imap.zoho.com` (or `.in`) | App-specific password. |
| Microsoft 365 / Outlook | `smtp.office365.com` | `587` | `outlook.office365.com` | SMTP AUTH must be enabled on the mailbox. |
| Hostinger / Titan / cPanel | your host's `smtp.<domain>` | `465` | `imap.<domain>` | Use the mailbox password. |

Test it before trusting it: send yourself one message with `python3 agent.py run --dry-run`
first (that writes previews only), then a single live message with
`python3 agent.py run --limit 1`.

Deliverability basics, worth doing in the first week:

- Publish SPF, DKIM and DMARC for the sending domain (your mail provider shows the records).
- Send 10-15 a day for the first two weeks; the default is 15.
- Use a real signature, a real reply address and no tracking pixels - the agent adds none.
- Never buy a list. This agent only contacts businesses it found publicly and scored itself.

### 2. A scheduler link (recommended)

Create a booking page (Cal.com, Google Calendar appointment schedule, Setmore) with 30-minute
slots and availability matching the office hours, then set `BOOKING_URL` in the secrets.
Replies then pick their own time and the booking lands in your calendar.

Without a link the agent proposes two specific slots and attaches a `.ics` invitation for the
first one, so the prospect can still accept in one click.

### 3. Search API for discovery

The research step works from public company websites; discovery needs a search API key.
Any one of these is enough:

- **serper.dev** - 2,500 free queries, set `SEARCH_PROVIDER=serper`, `SEARCH_API_KEY=...`
- **Brave Search API** - free tier, set `SEARCH_PROVIDER=brave`
- **Tavily** - 1,000 free searches/month, set `SEARCH_PROVIDER=tavily`

Without a key the agent still enriches and emails companies you add to
`discovery.seed_contacts` or `discovery.seed_domains`.

### 4. GitHub (this is what makes it daily)

The schedule lives in `.github/workflows/agent.yml`. Push this repository to GitHub, then add
these under **Settings -> Secrets and variables -> Actions**:

```
FROM_EMAIL, FROM_NAME, FROM_PHONE           # sender identity
SMTP_HOST, SMTP_PORT, SMTP_USERNAME, SMTP_PASSWORD
IMAP_HOST, IMAP_PORT, IMAP_USERNAME, IMAP_PASSWORD
OWNER_EMAIL                                 # where the daily digest goes
BOOKING_URL                                 # optional scheduler link
SEARCH_PROVIDER, SEARCH_API_KEY
```

That is all. The workflow runs at 10:00 IST Monday-Saturday, commits the updated CSVs and the
report back to the repository, and can also be started by hand with **Run workflow**
(tick `dry_run` for a rehearsal). If the branch is protected, allow the Actions bot to push, or
the state commit step will fail after the emails have already gone out.

Keep the repository private: it holds your pipeline data, not your passwords (those are secrets).

## Commands

```bash
cd outreach
python3 set_password.py                 # store the App password in .env, hidden input
python3 agent.py check                  # what is configured, what is missing
python3 agent.py verify                 # SMTP + IMAP login test, sends nothing
python3 agent.py verify --send          # + one real email to ourselves, read back via IMAP
python3 agent.py selftest               # internal smoke test, no network
python3 simulate.py                     # full lifecycle simulation, fake mailbox
python3 agent.py run --offline           # no network at all: seeds, planning, rendering
python3 agent.py run --dry-run           # renders real emails to reports/dry-run/<date>/
python3 agent.py run --limit 1           # one real email, for the first live test
python3 agent.py run                     # the daily job
python3 dashboard.py                    # dashboard at http://127.0.0.1:8787
```

A run with no SMTP credentials automatically becomes a dry run, so nothing can be sent by
accident. `SENDING_DISABLED=1` pauses all sending while discovery and research continue.

## Dashboard

Two ways to look at the same data:

- **Live app:** `cd outreach && python3 dashboard.py` then open http://127.0.0.1:8787. It reads
  the CSVs on every load and refreshes itself every 60 seconds. It binds to `127.0.0.1` only,
  so it is not reachable from other machines.
- **Snapshot:** every agent run also writes `reports/dashboard.html`, a single self-contained
  page with no server needed. After a GitHub run, pull the repository and open that file. You
  can regenerate it any time with `python3 dashboard.py --export reports/dashboard.html`.

What is on it: contacts, emails sent, replies with reply rate, calls booked, prospects without
an email, today's send count against the limit, the stage funnel, 14 days of send activity,
the intro calls you need to attend, replies the agent will not answer alone, the full pipeline
with search and stage filters (click a column header to sort), the research queue, performance
by sector, the suppression list, run history and links to the daily reports.

`python3 dashboard.py --demo --export reports/dashboard-demo.html` renders the layout with
sample data for a design review; that file is gitignored.

Before going live, `python3 simulate.py` runs the whole pipeline against a disposable copy: six
demo companies, six intro emails, an interested reply, a booking email with a calendar invite, a
confirmation, a quoted reply, an unsubscribe, a bounce, an auto-reply and a follow-up. It uses a
fake mailbox and a temporary folder, so nothing is sent and no real data changes.

## Files

| Path | Purpose |
| --- | --- |
| `agent.py` | The whole pipeline: discovery, research, scoring, mail, replies, booking, reports |
| `dashboard.py` | Local dashboard app, snapshot exporter and demo renderer |
| `config.json` | Sender, company details, ICP, search queries, limits, follow-up timing |
| `templates.json` | First emails per sector, follow-ups, booking reply, signature |
| `data/contacts.csv` | The CRM: every prospect, score, stage, follow-up date, reply |
| `data/needs_contact.csv` | Discovered companies still missing a usable contact email |
| `data/state.json` | Suppression list, processed replies, send counters, escalations, run log |
| `reports/YYYY-MM-DD.md` | Daily report: funnel, warm replies, calls booked, asks for you |
| `reports/dashboard.html` | Snapshot of the dashboard, rebuilt on every run |
| `.env` | Your local app password and keys (gitignored) |
| `.env.example` | Every variable the agent reads |
| `../.github/workflows/agent.yml` | Daily schedule and state commit |

## Stages in `contacts.csv`

`new` -> `contacted` -> `followed_up` -> `booking_offered` -> `booked`,
with `not_interested`, `unsubscribed`, `bounced` and `closed` as exits.

## Tuning the pipeline

- **Who gets contacted:** `targeting.industry_profiles` (keywords, service focus, proof point)
  and `targeting.min_score`. Raise the score to narrow the list, lower it to widen it.
- **How many:** `sending.daily_limit` (15), `sending.min_score` (45).
- **What is searched:** `discovery.queries` - the agent rotates through them, six per run.
- **What is said:** `templates.json`. Placeholders are validated by `check`; an unknown
  placeholder is reported instead of being mailed. `{{#if booking_url}}...{{/if}}` includes a
  paragraph only when that value is set.
- **Follow-up rhythm:** `sending.followups` (`after_days` per step, two steps by default).

## Boundaries

- One email per company address per sequence; follow-ups stop on any reply.
- Unsubscribe, "not interested" and bounces go to a permanent suppression list in `state.json`.
- Every email carries a business postal address and a reply-to-unsubscribe line plus a
  `List-Unsubscribe` header.
- The agent only emails generic business inboxes published on the company's own website. It does
  not guess addresses, scrape personal data or contact individuals who opted out.
- Cold B2B email is lawful in many markets on a legitimate-interest basis, but rules differ
  (GDPR/PECR in the EU and UK, CAN-SPAM in the US, DPDP in India, CASL in Canada). Confirm the
  basis for each market you target and keep the unsubscribe path working.
