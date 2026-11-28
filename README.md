# Prescrivio Solution’s Ltd. — corporate website

A static, dependency-free corporate website for a multidisciplinary scientific research and
pharmaceutical services organisation. 34 pages, generated from structured content in `src/data`.

## Run

```bash
bun run dev     # builds and serves at http://127.0.0.1:4173
bun run build   # writes the deployable site to dist/
bun run serve   # serves an existing dist/ (no rebuild)
```

There are no runtime dependencies — Bun renders the pages and the site is plain HTML, CSS and JS.

## Structure

```
src/
  build.ts            page list, sitemap.xml, robots.txt, dist output
  dev.ts / serve.ts   local static server
  lib/
    layout.ts         HTML shell, header/nav/footer, SEO + JSON-LD helpers
    components.ts     cards, forms, capability explorer, job list
    icons.ts          inline SVG icon set
  data/
    site.ts           company details, stats, values, approach, team
    services.ts       service index; per-service modules in data/services/
    industries.ts     nine industry sectors
    projects.ts       anonymised case studies
    insights*.ts      knowledge-centre articles
  pages/              one module per page type
public/               css, js, images, favicon (copied into dist/)
```

## Editing content

| Change | File |
| --- | --- |
| Company details, stats, values, team | `src/data/site.ts` |
| A service (copy, scope, FAQs, meta) | `src/data/services/<name>.ts` |
| Industries | `src/data/industries.ts` |
| Case studies | `src/data/projects.ts` |
| Articles | `src/data/insights-part1.ts`, `insights-part2.ts` |
| Navigation / header / footer | `src/lib/layout.ts` |
| Colours, type, spacing | `public/css/styles.css` (`:root` tokens) |

Adding a service automatically produces its card, mega-menu entry, footer link, service page and
sitemap entry. Adding an article does the same for the knowledge centre.

## Before launch — required confirmations

Business details are set in `src/data/site.ts` for:

- `email` — prescriviosolutions@gmail.com
- `phone`, `phoneHref`, `whatsappNumber` — +91 82642 09581
- `address` — F-250, Phase 8B, Sector 74, Mohali, Punjab, India
- `officeHours` — 24 hours Monday to Saturday, closed Sunday (drives the Contact page and schema)

Still to confirm:

- `linkedin` — company profile URL
- `analyticsId` — GA4 measurement ID (`G-…`); analytics is disabled while empty
- `searchConsoleId` — Google Search Console verification token
- `formEndpoint` — see below
- `bookingUrl` — live scheduler embed (see Booking below)

Also confirm: team names/designations and photographs, live vacancies, verifying any accreditation
or certification text before it is published, and legal review of the Privacy Policy and Terms.

## Forms

Enquiry and career forms are validated client-side in three steps, with a summary/review step and
spam honeypot. Delivery works in one of two modes:

1. **Direct delivery (recommended).** Set `formEndpoint` in `src/data/site.ts` to a form handler URL
   (Formspree, Netlify Forms, a CRM endpoint, or your own function). The form posts `FormData`
   including file attachments.
2. **Email fallback (default while unset).** The form composes the enquiry and opens the visitor's
   email client addressed to the configured business email. Attachments must be attached manually
   in that email.

No analytics or tracking cookies load until a visitor accepts them, and only if `analyticsId` is set.

## Booking a meeting

`/book/` has two modes, controlled by `bookingUrl` in `src/data/site.ts`:

1. **Built-in (default).** The visitor picks a date and time (IST), and the page generates a
   calendar invitation (`.ics` download plus an "Add to Google Calendar" link) and prepares an
   email to the business inbox. Meetings sync to the visitor's calendar immediately; the company
   confirms the slot by email.
2. **Live scheduler embed.** Set `bookingUrl` to a hosted scheduler's booking or embed URL
   (for example a Setmore booking page). The page then renders it in place of the built-in form,
   and confirmed bookings appear directly in the connected Google/Outlook calendar.

To make bookings land automatically on the company calendar, sign up for a scheduler, set
availability to 24 hours Monday–Saturday (Sunday closed), connect Google Calendar and Outlook,
then paste the booking URL into `bookingUrl` and rebuild.

## Deployment

`dist/` is a complete static site. Upload it to any static host (Cloudflare Pages, Netlify, Vercel,
S3 + CloudFront, or standard web hosting) with:

- `index.html` as the directory index (clean URLs use `/<page>/`)
- `404.html` as the not-found document
- HTTPS enforced (required for form and privacy expectations)
- `sitemap.xml` submitted to Google Search Console after the domain is live

Update `site.url` in `src/data/site.ts` to the production domain before the final build so canonical
URLs, Open Graph URLs, schema and the sitemap all point to the live site.

## Automated outreach agent

`outreach/` holds a self-contained Python agent (standard library only) that researches prospective
clients, writes to them from the company mailbox, follows up, and books introductory calls. It is
scheduled daily by `.github/workflows/agent.yml`. Setup, credentials and operating notes are in
`outreach/README.md`.
