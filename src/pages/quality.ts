import { layout, pageHero, ctaBand, eyebrow, sectionHead, icon, button, accordion } from "../lib/layout";
import { qualityGrid } from "../lib/components";
import { site } from "../data/site";

const faqs = [
  {
    q: "Which accreditations does Prescrivio hold?",
    a: "Accreditation and certification details are published only once evidence has been verified and approved by the company. Please contact us directly for the current status of any specific accreditation relevant to your study, and request supporting documentation in writing.",
  },
  {
    q: "Can you confirm whether a study will be run to a particular guideline?",
    a: "We discuss the applicable technical guidance during study planning and confirm the basis in the protocol. Because applicability varies by study type, product and market, we confirm this in writing before work starts rather than relying on a general statement.",
  },
  {
    q: "How is client data protected?",
    a: "Client identity, compound information and study data are treated as confidential. Access is restricted to the project team, records are controlled, and any published material is anonymised unless written permission has been given.",
  },
  {
    q: "What documentation is provided with a study?",
    a: "A study file typically includes the protocol and any amendments, raw data and calculations, the final report and supporting records. The specific document set is agreed at project initiation.",
  },
  {
    q: "How are deviations and unexpected results handled?",
    a: "They are documented, investigated and reported. A deviation is not hidden because it is inconvenient; it is recorded with its impact assessed so the reader understands what happened and what it means for the conclusion.",
  },
];

const body = `${pageHero({
  eyebrow: "Quality & compliance",
  title: "Quality is a method,",
  accent: "not a badge.",
  intro:
    "We describe our quality commitments in terms of how work is planned, recorded, checked and reported — because those are the things a client can verify in the study file.",
  crumbs: [{ label: "Home", href: "/" }, { label: "Quality & Compliance" }],
  image: "/images/analytical-chemistry.jpg",
  primary: { href: "/contact/", label: "Request quality information" },
  stats: [
    { value: "Documented", label: "Protocols and records" },
    { value: "Reviewed", label: "Before release" },
    { value: "Confidential", label: "Client data handling" },
  ],
})}

<section class="section">
  <div class="container">
    <div class="section-head">
      ${eyebrow("Our commitments")}
      <h2>Eight commitments we can be held to</h2>
      <p>Each one corresponds to something visible in the way a project is run — not a statement of intent that cannot be checked.</p>
    </div>
    ${qualityGrid()}
  </div>
</section>

<section class="section section--paper">
  <div class="container">
    <div class="split">
      <div data-reveal>
        ${eyebrow("Documented study process")}
        <h2>How a study is controlled</h2>
        <p class="lede">A study is only as reliable as its record. Our process is built so that a reviewer can reconstruct what was done, why, by whom and with what result.</p>
        <ul class="scope-list" style="margin-top:24px">
          ${[
            ["Protocol and approval", "Scientific rationale, methods, acceptance criteria and responsibilities are defined and approved before work begins."],
            ["Controlled execution", "Records are made at the time of work, with amendments documented rather than overwritten."],
            ["Internal review", "Data, calculations and the draft report are reviewed independently before release."],
            ["Retention and retrieval", "Study files are retained and can be retrieved for audit, transfer or follow-up questions."],
          ]
            .map(
              (item, i) => `<li><span class="scope-list__num">${String(i + 1).padStart(2, "0")}</span><span><b>${item[0]}</b><span>${item[1]}</span></span></li>`
            )
            .join("")}
        </ul>
      </div>
      <div class="split__media" data-reveal>
        <img src="/images/hero-laboratory.jpg" alt="Scientists working under controlled laboratory conditions" loading="lazy" width="1392" height="752" style="aspect-ratio:4/3.4">
      </div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="grid grid--2" style="gap:24px">
      <div class="card" style="padding:32px" data-reveal>
        <span class="industry-card__icon">${icon("lock")}</span>
        <h2 style="font-size:1.4rem">Confidentiality by default</h2>
        <p style="color:var(--muted);line-height:1.7;font-size:.92rem">Client identity, molecular structures, formulations and study data are confidential. Access is limited to those who need it to deliver the work. Case studies published on this site are anonymised, and no client name or proprietary detail is disclosed without written permission.</p>
        <p style="color:var(--muted);line-height:1.7;font-size:.92rem">Where a client requires a confidentiality agreement before technical discussion, we are happy to put one in place first.</p>
      </div>
      <div class="card" style="padding:32px" data-reveal>
        <span class="industry-card__icon">${icon("document")}</span>
        <h2 style="font-size:1.4rem">Integrity in reporting</h2>
        <p style="color:var(--muted);line-height:1.7;font-size:.92rem">Results are reported as generated. Where a finding is ambiguous, the report says so and proposes what would resolve it. Where a method has limitations, they are stated. Conclusions are separated from data so a reader can judge the evidence for themselves.</p>
        <p style="color:var(--muted);line-height:1.7;font-size:.92rem">This is slower than writing a clean narrative. It is also the only basis on which a scientific partner should be relied upon.</p>
      </div>
    </div>
  </div>
</section>

<section class="section section--paper">
  <div class="container container--narrow">
    <div class="card" style="padding:clamp(26px,4vw,44px);border-left:3px solid var(--teal)" data-reveal>
      <span class="card__kicker">Verification statement</span>
      <h2 style="font-size:1.55rem">Accreditations, certifications and regulatory status</h2>
      <p style="color:var(--muted);line-height:1.75">This website does not display GLP, GMP, ISO, NABL, OECD or other certification, accreditation or regulatory approval claims. Where such details are relevant to your programme, they are provided directly and in writing, with supporting evidence, once verified by the company.</p>
      <p style="color:var(--muted);line-height:1.75">A dedicated space is reserved here for verified certificates, accreditation details and quality policies when those documents are approved for publication.</p>
      <div class="deliverables" style="margin-top:20px">
        ${["Certificate register (reserved)", "Scope of accreditation (reserved)", "Quality policy document (reserved)", "Regulatory statements (reserved)"]
          .map(
            (d) => `<div class="deliverable" style="background:var(--paper);border-style:dashed">${icon("document")}<span>${esc(d)}</span></div>`
          )
          .join("")}
      </div>
      ${button("/contact/", "Request quality documentation", "primary")}
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head">
      ${eyebrow("Laboratory practice")}
      <h2>Controls that support the science</h2>
      <p>Appropriate laboratory practice is a practical discipline: equipment that is checked, reagents that are controlled, methods that are documented and analysts who are trained for the work they perform.</p>
    </div>
    <div class="grid grid--4" style="gap:18px">
      ${[
        ["Equipment & calibration", "Instruments are maintained and checked so that a measurement means what it claims."],
        ["Method documentation", "Methods are written to be followed identically by a different analyst on a different day."],
        ["Training & competence", "Analysts are trained for the techniques they use, with competence recorded."],
        ["Data handling", "Raw data are retained, calculations traceable and changes documented."],
      ]
        .map(
          (c, i) => `<div style="border:1px solid var(--line);border-radius:12px;padding:22px;background:#fff" data-reveal>
          <div class="value__num">${String(i + 1).padStart(2, "0")}</div>
          <h3 style="font-size:.98rem">${esc(c[0])}</h3>
          <p style="font-size:.83rem;color:var(--muted);line-height:1.6;margin:0">${esc(c[1])}</p>
        </div>`
        )
        .join("")}
    </div>
  </div>
</section>

<section class="section section--paper">
  <div class="container container--narrow">
    ${sectionHead({ eyebrow: "Questions", title: "Quality and compliance enquiries" })}
    ${accordion(faqs, "quality-faq")}
  </div>
</section>

${ctaBand({
  title: "Need quality information for your vendor assessment?",
  text: "Tell us which documents or statements your procurement or quality team requires, and we will respond with what can be verified and provided.",
  primaryLabel: "Contact our team",
})}`;

function esc(v: string): string {
  return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function qualityPage(): string {
  return layout({
    active: "quality",
    meta: {
      title: "Quality & Compliance | Scientific Integrity & Data Accuracy | Prescrivio",
      description:
        "Our quality commitments: scientific integrity, data accuracy, documented study processes, independent review, client confidentiality and appropriate laboratory practice.",
      path: "/quality-compliance/",
      keywords: ["contract research quality", "scientific data integrity", "laboratory quality processes"],
      schema: [{ "@type": "WebPage", name: "Quality and compliance", url: `${site.url}/quality-compliance/` }],
    },
    body,
  });
}
