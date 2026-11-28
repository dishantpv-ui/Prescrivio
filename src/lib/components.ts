import { icon, type IconName } from "./icons";
import { esc } from "./layout";
import { site, stats, whyChoose, approach, values, team, sectorList, qualityCommitments } from "../data/site";
import { services } from "../data/services";
import type { Industry } from "../data/industries";
import type { Project } from "../data/projects";
import type { Article } from "../data/insights-types";
import { industries } from "../data/industries";

/* --------------------------------------------------------------- Cards */

export function serviceCards(list = services, compact = false): string {
  return `<div class="grid grid--3 grid--wide">${list
    .map(
      (s, i) => `<article class="card card--service" data-reveal style="--reveal-delay:${(i % 3) * 70}ms">
      <div class="card__media">
        <span class="card__index">${String(i + 1).padStart(2, "0")}</span>
        <img src="${s.image}" alt="${esc(s.imageAlt)}" loading="lazy" width="1184" height="880">
      </div>
      <div class="card__body">
        <span class="card__kicker">${esc(s.navShort)}</span>
        <h3 class="card__title"><a href="/services/${s.slug}/">${esc(s.title)}</a></h3>
        <p class="card__text">${esc(compact ? s.tagline : s.summary)}</p>
        <div class="card__foot">
          <a class="link-arrow" href="/services/${s.slug}/">View details ${icon("arrow-right")}</a>
        </div>
      </div>
    </article>`
    )
    .join("")}</div>`;
}

export function industryGrid(list: Industry[] = industries, limit = 9): string {
  return `<div class="grid grid--3 grid--wide">${list
    .slice(0, limit)
    .map(
      (ind, i) => `<a class="industry-card" href="/industries/#${ind.slug}" data-reveal style="--reveal-delay:${(i % 3) * 60}ms">
      <span class="industry-card__icon">${icon(ind.icon)}</span>
      <h3>${esc(ind.name)}</h3>
      <p>${esc(ind.summary)}</p>
      <span class="industry-card__link">Explore sector ${icon("arrow-right")}</span>
    </a>`
    )
    .join("")}</div>`;
}

export function insightCards(list: Article[], withFilter = false): string {
  const cards = list
    .map(
      (a, i) => `<article class="card" data-filter-item="${esc(a.category.toLowerCase())}" data-reveal style="--reveal-delay:${(i % 3) * 60}ms">
      <div class="card__media"><img src="${a.image}" alt="${esc(a.imageAlt)}" loading="lazy" width="1184" height="880"></div>
      <div class="card__body">
        <span class="card__kicker">${esc(a.category)}</span>
        <h3 class="card__title"><a href="/insights/${a.slug}/">${esc(a.title)}</a></h3>
        <p class="card__text">${esc(a.excerpt)}</p>
        <div class="card__foot">
          <a class="link-arrow" href="/insights/${a.slug}/">Read article ${icon("arrow-right")}</a>
          <span class="muted" style="font-size:.76rem">${esc(a.readTime)}</span>
        </div>
      </div>
    </article>`
    )
    .join("");

  if (!withFilter) return `<div class="grid grid--3 grid--wide">${cards}</div>`;

  const cats = ["All", ...Array.from(new Set(list.map((a) => a.category)))];
  return `<div data-filter-group>
    <div class="chips" style="margin-bottom:28px" role="group" aria-label="Filter articles by topic">
      ${cats
        .map(
          (c, i) =>
            `<button class="chip${i === 0 ? " is-active" : ""}" type="button" data-filter="${c === "All" ? "all" : esc(c.toLowerCase())}" aria-pressed="${i === 0}">${esc(c)}</button>`
        )
        .join("")}
    </div>
    <div class="grid grid--3 grid--wide">${cards}</div>
  </div>`;
}

export function caseCards(list: Project[]): string {
  return `<div class="grid" style="gap:26px">${list
    .map(
      (p, i) => `<article class="case-card" data-filter-item="${esc(p.tags.join(" "))}" data-reveal style="--reveal-delay:${(i % 3) * 60}ms">
      <div class="case-card__media">
        <span class="case-card__tag">${esc(p.sector)}</span>
        <img src="${p.image}" alt="${esc(p.imageAlt)}" loading="lazy" width="1184" height="880">
      </div>
      <div class="case-card__body">
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.summary)}</p>
        <div class="case-card__facts">
          ${p.facts
            .slice(0, 2)
            .map((f) => `<div class="case-fact"><span>${esc(f.label)}</span><b>${esc(f.value)}</b></div>`)
            .join("")}
        </div>
        <div class="case-card__foot">
          <a class="link-arrow" href="/projects/${p.slug}/">Read the case study ${icon("arrow-right")}</a>
        </div>
      </div>
    </article>`
    )
    .join("")}</div>`;
}

/* --------------------------------------------------------------- Blocks */

export function statStrip(): string {
  return `<section class="stat-strip" aria-label="Company at a glance">
    <div class="container">
      <div class="stat-strip__grid">
        ${stats
          .map(
            (s) => `<div class="stat-strip__item">
          <div class="stat-strip__value"><span data-count="${s.value}">${s.value}</span>${s.suffix ? `<em>${s.suffix}</em>` : ""}</div>
          <div class="stat-strip__label">${esc(s.label)}</div>
        </div>`
          )
          .join("")}
      </div>
    </div>
  </section>`;
}

export function statsBand(): string {
  return `<div class="stats-band">
    ${stats
      .map(
        (s) => `<div class="stats-band__item">
        <div class="stats-band__value"><span data-count="${s.value}">${s.value}</span>${s.suffix ? `<em>${s.suffix}</em>` : ""}</div>
        <div class="stats-band__label">${esc(s.label)}</div>
      </div>`
      )
      .join("")}
  </div>`;
}

export function ticker(): string {
  const items = [
    "Preclinical research",
    "Toxicology",
    "Pharmacology & PK/PD",
    "Analytical chemistry",
    "Microbiology",
    "Biotechnology",
    "Formulation development",
    "Medical device safety",
    "Nutraceuticals",
    "Environmental testing",
  ];
  const row = items.map((i) => `<span class="ticker__item">${esc(i)}</span>`).join("");
  return `<div class="ticker" aria-hidden="true"><div class="ticker__track">${row}${row}</div></div>`;
}

export function whyGrid(light = false): string {
  return `<div class="why-grid${light ? " why-grid--light" : ""}">
    ${whyChoose
      .map(
        (w, i) => `<div class="why-item" data-reveal style="--reveal-delay:${(i % 4) * 50}ms">
        <span class="why-item__num">${String(i + 1).padStart(2, "0")}</span>
        <h3>${esc(w.title)}</h3>
        <p>${esc(w.text)}</p>
      </div>`
      )
      .join("")}
  </div>`;
}

export function processGrid(): string {
  return `<div class="process">
    ${approach
      .map(
        (step, i) => `<div class="process__step" data-reveal style="--reveal-delay:${i * 50}ms">
        <div class="process__num">${String(i + 1).padStart(2, "0")}</div>
        <h3>${esc(step.title)}</h3>
        <p>${esc(step.text)}</p>
      </div>`
      )
      .join("")}
  </div>
  <p class="process-note">This is our general service approach. Every programme is adapted to the specific product, market and scientific question — scope, methods and timelines are agreed with you before work begins.</p>`;
}

export function valuesGrid(): string {
  return `<div class="values-grid">
    ${values
      .map(
        (v, i) => `<div class="value" data-reveal style="--reveal-delay:${(i % 4) * 50}ms">
        <div class="value__num">${String(i + 1).padStart(2, "0")}</div>
        <h3>${esc(v.title)}</h3>
        <p>${esc(v.text)}</p>
      </div>`
      )
      .join("")}
  </div>`;
}

export function teamGrid(): string {
  return `<div class="team-grid">
    ${team
      .map(
        (person, i) => `<article class="person" data-reveal style="--reveal-delay:${(i % 3) * 60}ms">
        <div class="person__photo">
          <img src="${person.photo}" alt="${esc(person.photoAlt)}" loading="lazy" width="1184" height="880">
        </div>
        <div class="person__body">
          <h3>${esc(person.title)}</h3>
          <span class="person__role">${esc(person.role)}</span>
          <p class="person__bio">${esc(person.text)}</p>
        </div>
      </article>`
      )
      .join("")}
  </div>`;
}

export function qualityGrid(): string {
  return `<div class="grid grid--2" style="gap:0;border-top:1px solid var(--line);border-left:1px solid var(--line)">
    ${qualityCommitments
      .map(
        (q, i) => `<div style="padding:26px;border-right:1px solid var(--line);border-bottom:1px solid var(--line);background:#fff;--reveal-delay:${(i % 2) * 60}ms" data-reveal>
        <span class="industry-card__icon" style="margin-bottom:14px">${icon(q.icon)}</span>
        <h3 style="font-size:1rem">${esc(q.title)}</h3>
        <p style="font-size:.85rem;color:var(--muted);line-height:1.6;margin:0">${esc(q.text)}</p>
      </div>`
      )
      .join("")}
  </div>`;
}

/* ---------------------------------------------------------------- Forms */

interface FieldOpts {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  full?: boolean;
  options?: string[];
  hint?: string;
  autocomplete?: string;
  optional?: boolean;
}

function field(o: FieldOpts): string {
  const req = o.required ? ' required aria-required="true"' : "";
  const reqMark = o.required ? '<span class="req">*</span>' : o.optional ? '<span class="opt">optional</span>' : "";
  const id = `f-${o.name}`;
  const common = `id="${id}" name="${o.name}"${req}${o.autocomplete ? ` autocomplete="${o.autocomplete}"` : ""}`;
  let input = "";
  if (o.type === "textarea") {
    input = `<textarea class="textarea" ${common} placeholder="${esc(o.placeholder || "")}"></textarea>`;
  } else if (o.type === "select") {
    input = `<select class="select" ${common}>
      <option value="">Please select…</option>
      ${(o.options || []).map((opt) => `<option value="${esc(opt)}">${esc(opt)}</option>`).join("")}
    </select>`;
  } else {
    input = `<input class="input" type="${o.type || "text"}" ${common} placeholder="${esc(o.placeholder || "")}">`;
  }
  return `<div class="field${o.full ? " field--full" : ""}">
    <label for="${id}">${esc(o.label)} ${reqMark}</label>
    ${input}
    ${o.hint ? `<span class="field__hint">${esc(o.hint)}</span>` : ""}
    <span class="field__error">This field is required.</span>
  </div>`;
}

function stepsHeader(labels: string[]): string {
  return `<div class="form-steps">
    ${labels
      .map(
        (l, i) => `<span class="form-step-dot${i === 0 ? " is-active" : ""}" data-dot="${i + 1}"><b>${i + 1}</b>${esc(l)}</span>`
      )
      .join("")}
  </div>`;
}

function consent(extra = ""): string {
  return `<div class="field field--full" style="margin-top:6px">
    <label class="checkbox">
      <input type="checkbox" name="consent" value="yes" required>
      <span>I consent to ${esc(site.legalName)} processing the information above to respond to my enquiry, in line with the <a href="/privacy/">Privacy Policy</a>. ${extra}</span>
    </label>
    <span class="field__error">Please confirm to continue.</span>
  </div>`;
}

function successPanel(title: string, text: string): string {
  return `<div class="form-success" hidden>
    <div class="form-success__icon">${icon("check")}</div>
    <h3>${esc(title)}</h3>
    <p>${esc(text)}</p>
  </div>`;
}

export function enquiryForm(opts?: { id?: string; compact?: boolean }) {
  const id = opts?.id || "enquiry-form";
  return `<form class="form-card" id="${id}" data-wizard data-form-type="enquiry" novalidate>
    <input type="hidden" name="formName" value="Website enquiry">
    <div style="position:absolute;left:-9999px" aria-hidden="true"><input type="text" name="website" tabindex="-1" autocomplete="off"></div>
    ${stepsHeader(["Your details", "Project scope", "Review & send"])}
    <p class="sr-only" data-step-live aria-live="polite">Step 1 of 3</p>

    <div class="form-step is-active" data-step="1" data-step-title="Step 1 of 3 — Your details">
      <div class="form-grid">
        ${field({ name: "name", label: "Full name", required: true, autocomplete: "name", placeholder: "Dr. Alex Morgan" })}
        ${field({ name: "company", label: "Company name", required: true, autocomplete: "organization", placeholder: "Organisation" })}
        ${field({ name: "email", label: "Business email", type: "email", required: true, autocomplete: "email", placeholder: "you@company.com" })}
        ${field({ name: "phone", label: "Contact number", type: "tel", required: true, autocomplete: "tel", placeholder: "Including country code" })}
        ${field({ name: "country", label: "Country", required: true, autocomplete: "country-name", placeholder: "Country of operation" })}
        ${field({ name: "jobTitle", label: "Job title", optional: true, autocomplete: "organization-title", placeholder: "Optional" })}
      </div>
      <div class="form-actions">
        <span class="form-actions__note">Step 1 of 3 · Your details stay confidential.</span>
        <button class="btn btn--primary" type="button" data-next>Continue ${icon("arrow-right")}</button>
      </div>
    </div>

    <div class="form-step" data-step="2" data-step-title="Step 2 of 3 — Project scope">
      <div class="form-grid">
        ${field({ name: "industry", label: "Industry", type: "select", required: true, options: ["Pharmaceutical", "Biotechnology / biopharmaceutical", "Medical devices / healthcare", "Nutraceuticals / dietary supplements", "Cosmetics / personal care", "Agrochemical", "Chemicals / industrial", "Food & beverage", "Environmental / water", "Research institution / laboratory", "Other"] })}
        ${field({ name: "service", label: "Service required", type: "select", required: true, options: services.map((s) => s.title).concat(["Multiple services", "Not yet defined"]) })}
        ${field({ name: "message", label: "Project description", type: "textarea", required: true, full: true, placeholder: "Describe the product, the stage of development and the question you need answered." })}
        ${field({ name: "timeline", label: "Expected project timeline", type: "select", required: true, options: ["Immediate (within 1 month)", "1–3 months", "3–6 months", "6–12 months", "Planning / budget stage"] })}
        ${field({ name: "budget", label: "Indicative budget", type: "select", optional: true, options: ["To be discussed", "Under £10,000", "£10,000 – £50,000", "£50,000 – £150,000", "Above £150,000"] })}
      </div>
      <div class="form-actions">
        <button class="btn btn--ghost" type="button" data-prev>${icon("arrow-up")} Back</button>
        <button class="btn btn--primary" type="button" data-next>Review enquiry ${icon("arrow-right")}</button>
      </div>
    </div>

    <div class="form-step" data-step="3" data-step-title="Step 3 of 3 — Review and send">
      <div class="form-review" data-review></div>
      <p class="field__hint" style="margin-top:10px" data-file-note></p>
      <div class="form-grid" style="margin-top:18px">
        <div class="field field--full">
          <label for="f-attachment">Supporting document <span class="opt">optional</span></label>
          <label class="file-drop" for="f-attachment">
            ${icon("upload")}
            <span><strong>Attach a brief, protocol or specification</strong><span>PDF, DOC or XLSX · up to 10 MB</span></span>
            <input type="file" id="f-attachment" name="attachment" accept=".pdf,.doc,.docx,.xls,.xlsx">
          </label>
        </div>
        ${consent("I understand that an enquiry does not create a contract.")}
      </div>
      <div class="form-actions">
        <button class="btn btn--ghost" type="button" data-prev>${icon("arrow-up")} Back</button>
        <button class="btn btn--primary" type="submit">Submit your enquiry ${icon("arrow-right")}</button>
      </div>
      <p class="form-actions__note" data-form-error hidden style="color:#c0392b;margin-top:14px"></p>
    </div>

    ${successPanel(
      "Thank you — your enquiry has been prepared.",
      "Your email client will open with the enquiry details. If it does not, please email us directly and we will respond within one business day."
    )}
  </form>`;
}

/* --------------------------------------------------------------- Extras */

export function capabilityExplorer(items = services): string {
  const list = items
    .map(
      (s, i) => `<button class="cap-item${i === 0 ? " is-active" : ""}" type="button" role="tab" aria-selected="${i === 0}" data-cap="${s.slug}" data-title="${esc(s.title)}" data-index="${String(i + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}">
      <span class="cap-item__num">${String(i + 1).padStart(2, "0")}</span>
      <span>
        <span class="cap-item__title">${esc(s.title)}</span>
        <span class="cap-item__desc">${esc(s.tagline)}</span>
      </span>
      <span class="cap-item__go">${icon("arrow-up-right")}</span>
    </button>`
    )
    .join("");

  return `<div class="cap-explorer">
    <div class="cap-list" role="tablist" aria-label="Core capabilities">${list}</div>
    <div class="cap-visual" aria-hidden="true">
      ${items
        .map(
          (s, i) => `<img src="${s.image}" alt="" class="${i === 0 ? "is-visible" : ""}" data-cap="${s.slug}" loading="${i === 0 ? "eager" : "lazy"}" width="1184" height="880">`
        )
        .join("")}
      <div class="cap-visual__caption">
        <b>${esc(items[0].title)}</b>
        <span>01 / ${String(items.length).padStart(2, "0")}</span>
      </div>
    </div>
  </div>`;
}

/* ----------------------------------------------------- Programme pathway */

interface PathwayStage {
  title: string;
  short: string;
  lede: string;
  points: string[];
  note: string;
  href: string;
  hrefLabel: string;
}

const pathwayStages: PathwayStage[] = [
  {
    title: "Scope the scientific question",
    short: "Feasibility & route",
    lede:
      "We start with the decision you need to make — the target, the formulation, the claim or the regulatory question — and map the shortest defensible route to an answer.",
    points: [
      "Technical review of the molecule, product or claim",
      "Route options with assumptions and limits stated",
      "Costed scope, sample requirements and indicative timeline",
    ],
    note: "Typical output — technical review and costed scope",
    href: "/contact/",
    hrefLabel: "Discuss a programme",
  },
  {
    title: "Generate the biological evidence",
    short: "Preclinical & safety",
    lede:
      "Safety and biological performance are established in models chosen for the question — not for convenience — so the data stand up when someone else reviews them.",
    points: [
      "Model selection matched to the intended use",
      "In vitro screening through to in vivo safety assessment",
      "Results interpreted against the decision they inform",
    ],
    note: "Typical output — study reports and a safety summary",
    href: "/services/preclinical-research-toxicology/",
    hrefLabel: "Preclinical & toxicology",
  },
  {
    title: "Develop the product",
    short: "Formulation & process",
    lede:
      "Formulation, process and analytical method development run together, so a candidate becomes a batch that can actually be made, tested and repeated.",
    points: [
      "Formulation and process development",
      "Prototype and trial batches with documented parameters",
      "Analytical methods developed alongside the product",
    ],
    note: "Typical output — formulation data and trial batch records",
    href: "/services/pharmaceutical-development/",
    hrefLabel: "Pharmaceutical development",
  },
  {
    title: "Test and characterise",
    short: "Analytical & microbiology",
    lede:
      "Methods are developed, validated and transferred before they are relied on — for assay, impurities, stability and microbial control.",
    points: [
      "Method development, validation and transfer",
      "Assay, impurity and stability testing",
      "Microbial control and preservative efficacy",
    ],
    note: "Typical output — validated methods and stability data",
    href: "/services/analytical-chemistry-testing/",
    hrefLabel: "Analytical chemistry",
  },
  {
    title: "Report and decide",
    short: "Data package & next step",
    lede:
      "The programme closes with one integrated package: methods, data, limitations and what the result means for the decision the work was commissioned to support.",
    points: [
      "Integrated report with methods, data and limitations",
      "Interpretation against the original objective",
      "A recommended next step, or support for review",
    ],
    note: "Typical output — integrated report and next-step plan",
    href: "/projects/",
    hrefLabel: "See example programmes",
  },
];

function helixMarkup(): string {
  const rungs = Array.from(
    { length: 26 },
    (_, i) => `<span class="helix__rung" style="--i:${i}"><i class="helix__bar"></i><b class="helix__dot helix__dot--a"></b><b class="helix__dot helix__dot--b"></b></span>`
  ).join("");
  return `<div class="helix" aria-hidden="true"><div class="helix__tilt"><div class="helix__spinner">${rungs}</div></div></div>`;
}

export function programmePathway(): string {
  const steps = pathwayStages
    .map(
      (s, i) => `<button class="pathway__step${i === 0 ? " is-active" : ""}" id="pathway-stage-${i + 1}" type="button" role="tab" aria-selected="${i === 0}" aria-controls="pathway-panel-${i + 1}" tabindex="${i === 0 ? "0" : "-1"}" data-stage="${i + 1}">
        <span class="pathway__step-num">${String(i + 1).padStart(2, "0")}</span>
        <span><span class="pathway__step-title">${esc(s.title)}</span><span class="pathway__step-sub">${esc(s.short)}</span></span>
      </button>`
    )
    .join("");

  const panels = pathwayStages
    .map(
      (s, i) => `<div class="pathway__panel" id="pathway-panel-${i + 1}" role="tabpanel" aria-labelledby="pathway-stage-${i + 1}" data-stage-panel="${i + 1}"${i === 0 ? "" : " hidden"}>
        <span class="pathway__kicker">Stage ${String(i + 1).padStart(2, "0")} of ${String(pathwayStages.length).padStart(2, "0")}</span>
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.lede)}</p>
        <ul class="pathway__points">
          ${s.points.map((p) => `<li>${icon("check")}<span>${esc(p)}</span></li>`).join("")}
        </ul>
        <div class="pathway__foot">
          <a class="link-arrow link-arrow--light" href="${s.href}">${esc(s.hrefLabel)} ${icon("arrow-right")}</a>
          <span class="pathway__note">${esc(s.note)}</span>
        </div>
      </div>`
    )
    .join("");

  return `<div class="pathway" data-pathway>
    <div class="pathway__rail" role="tablist" aria-label="Programme stages" aria-orientation="vertical">${steps}</div>
    <div class="pathway__detail">
      <div class="pathway__panels">${panels}</div>
      <div class="pathway__helix">${helixMarkup()}</div>
    </div>
  </div>`;
}

export function sectorChips(): string {
  return `<div class="chips" style="margin-top:22px">${sectorList
    .map((s) => `<span class="chip" style="cursor:default">${esc(s)}</span>`)
    .join("")}</div>`;
}

export function contactDetails(): string {
  return `<div class="contact-list">
    <div class="contact-item">
      <span class="contact-item__icon">${icon("mail")}</span>
      <div><h4>Email</h4><a href="mailto:${site.email}">${esc(site.email)}</a><small>For project enquiries and technical questions</small></div>
    </div>
    <div class="contact-item">
      <span class="contact-item__icon">${icon("phone")}</span>
      <div><h4>Telephone</h4><a href="tel:${site.phoneHref}">${esc(site.phone)}</a><small>Open 24 hours, Monday to Saturday</small></div>
    </div>
    <div class="contact-item">
      <span class="contact-item__icon">${icon("whatsapp")}</span>
      <div><h4>WhatsApp</h4><a href="https://wa.me/${site.whatsappNumber}" target="_blank" rel="noopener noreferrer">Start a WhatsApp conversation</a><small>Short queries and initial introductions</small></div>
    </div>
    <div class="contact-item">
      <span class="contact-item__icon">${icon("pin")}</span>
      <div><h4>Office</h4><p>${esc(site.address.line1)}<br>${esc(site.address.line2)}</p><small>Open 24 hours, Monday to Saturday · Sunday closed</small></div>
    </div>
    <div class="contact-item">
      <span class="contact-item__icon">${icon("linkedin")}</span>
      <div><h4>LinkedIn</h4><a href="${site.linkedin}" target="_blank" rel="noopener noreferrer">Prescrivio Solution’s Ltd.</a><small>Company news and scientific updates</small></div>
    </div>
  </div>`;
}

export function bookingForm(): string {
  return `<form class="form-card" id="booking-form" data-booking novalidate>
    <input type="hidden" name="formName" value="Meeting booking">
    <div style="position:absolute;left:-9999px" aria-hidden="true"><input type="text" name="website" tabindex="-1" autocomplete="off"></div>
    <div class="booking-fields">
      <div class="form-grid">
        ${field({ name: "name", label: "Full name", required: true, autocomplete: "name", placeholder: "Your name" })}
        ${field({ name: "company", label: "Company", required: true, autocomplete: "organization", placeholder: "Organisation" })}
        ${field({ name: "email", label: "Business email", type: "email", required: true, autocomplete: "email", placeholder: "you@company.com" })}
        ${field({ name: "phone", label: "Contact number", type: "tel", required: true, autocomplete: "tel", placeholder: "Including country code" })}
        ${field({ name: "country", label: "Country", required: true, autocomplete: "country-name", placeholder: "Country of operation" })}
        ${field({ name: "service", label: "Area of interest", type: "select", required: true, options: services.map((s) => s.title).concat(["General introduction", "Not sure yet"]) })}
        ${field({ name: "meetingType", label: "Meeting format", type: "select", required: true, options: ["Video call (Teams / Zoom / Google Meet)", "Telephone call", "In person — Mohali office"] })}
        ${field({ name: "duration", label: "Duration", type: "select", required: true, options: ["30 minutes", "45 minutes", "60 minutes"] })}
        <div class="field field--full">
          <span class="card__kicker" style="margin-bottom:0">Choose a slot · India Standard Time (IST)</span>
        </div>
        ${field({ name: "date", label: "Preferred date", type: "date", required: true, hint: "Monday to Saturday. Sunday appointments are not available." })}
        ${field({ name: "time", label: "Preferred start time (IST)", type: "time", required: true, hint: "Our office is open 24 hours, Monday to Saturday." })}
        ${field({ name: "notes", label: "What would you like to discuss?", type: "textarea", full: true, optional: true, placeholder: "A sentence on the product, project stage or question helps us prepare." })}
        ${consent("I understand the meeting is confirmed once the team replies.")}
      </div>
      <div class="form-actions">
        <span class="form-actions__note">Times are shown in IST (UTC+5:30). You will receive a calendar file and a confirmation.</span>
        <button class="btn btn--primary" type="submit">Book the meeting ${icon("arrow-right")}</button>
      </div>
    </div>
    <div class="form-success booking-result" hidden>
      <div class="form-success__icon">${icon("check")}</div>
      <h3>Meeting request prepared</h3>
      <p data-booking-summary></p>
      <div class="booking-actions">
        <a class="btn btn--primary" data-gcal href="#" target="_blank" rel="noopener noreferrer">Add to Google Calendar ${icon("arrow-up-right")}</a>
        <button class="btn btn--ghost" type="button" data-ics>${icon("document")} Download .ics</button>
        <a class="btn btn--ghost" data-mail href="#">${icon("mail")} Email the request</a>
      </div>
      <p class="field__hint" style="margin-top:16px">Your calendar entry is marked <strong>tentative</strong> until our team confirms the slot by email.</p>
    </div>
  </form>`;
}

export function iconBadge(name: IconName): string {
  return `<span class="industry-card__icon">${icon(name)}</span>`;
}
