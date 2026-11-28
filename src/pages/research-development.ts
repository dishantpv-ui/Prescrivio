import { layout, pageHero, ctaBand, eyebrow, sectionHead, icon, button, esc } from "../lib/layout";
import { processGrid, serviceCards } from "../lib/components";
import { site } from "../data/site";

const focusAreas = [
  { title: "Preclinical research", text: "Exploratory and confirmatory studies that establish biological activity and safety before clinical commitment." },
  { title: "Toxicology investigations", text: "Hazard characterisation and mechanistic follow-up when a finding needs explaining, not just recording." },
  { title: "Pharmacological evaluation", text: "Potency, dose–response and time-course work that connects concentration to biological effect." },
  { title: "PK/PD research", text: "Integrated exposure–response analysis supporting dose and formulation decisions." },
  { title: "Drug formulation development", text: "Pre-formulation, dosage form design and trial batches built around stability and manufacturability." },
  { title: "Biotherapeutic research", text: "Development support for biological candidates, including analytical and stability considerations." },
  { title: "Biotechnology & genetic research", text: "Gene cloning, expression, molecular diagnostics and genotypic characterisation." },
  { title: "Nutraceutical ingredient development", text: "Botanical characterisation and efficacy work tied to a measurable specification." },
  { title: "Nano-encapsulation research", text: "Delivery systems designed to improve solubility, stability or bioavailability — and evaluated, not assumed." },
  { title: "Analytical & stability studies", text: "Method development, validation and stability programmes that support release and shelf-life claims." },
  { title: "Trial batch development", text: "Development-scale manufacture with documentation suitable for review and transfer." },
];

const tabs = [
  {
    id: "safety",
    label: "Safety & preclinical",
    heading: "De-risking the candidate",
    text: "Safety questions are answered most cheaply before a programme is locked in. Our preclinical research combines in-vitro screens with in-vivo characterisation, sequenced so each stage informs the next and limited material is protected.",
    points: [
      "In-vitro hazard screening and mechanistic work",
      "Dose-range and repeat-dose tolerability studies",
      "Biological and toxicological risk assessment",
      "Independent verification of third-party data",
    ],
    image: "/images/preclinical-toxicology.jpg",
    alt: "Preclinical toxicology laboratory work",
  },
  {
    id: "pkph",
    label: "Pharmacology & PK/PD",
    heading: "Connecting exposure to effect",
    text: "Pharmacology describes what a molecule does; pharmacokinetics describes what the body does to it. Our research links the two so that formulation and dose decisions rest on an integrated view rather than separate tables.",
    points: [
      "Pharmacodynamic dose–response and time-course",
      "Pharmacokinetic exposure characterisation",
      "Enzyme kinetics and mechanism studies",
      "Comparative formulation evaluation",
    ],
    image: "/images/research-development.jpg",
    alt: "Researcher at an advanced microscope",
  },
  {
    id: "delivery",
    label: "Formulation & delivery",
    heading: "Making the dose reach the target",
    text: "Formulation research balances performance, stability and manufacture. We work from pre-formulation constraints through dosage form design and trial batches, with analytical feedback closing the loop.",
    points: [
      "Excipient compatibility and pre-formulation",
      "Solid, liquid and semi-solid dosage forms",
      "Nano-encapsulation and bioavailability work",
      "Trial batch manufacture and process learning",
    ],
    image: "/images/formulation.jpg",
    alt: "Pharmaceutical formulation equipment",
  },
  {
    id: "molecular",
    label: "Biotech & molecular",
    heading: "Building biological understanding",
    text: "Molecular biology underpins both research and product characterisation. Our teams deliver cloning and expression projects alongside microbiology and genetic research, with analytical methods suited to complex biological matrices.",
    points: [
      "Gene cloning and expression",
      "Molecular diagnostics and strain identification",
      "Prebiotic and probiotic characterisation",
      "Biological research and evaluation",
    ],
    image: "/images/biotechnology.jpg",
    alt: "Molecular biology laboratory work",
  },
];

const body = `${pageHero({
  eyebrow: "Research & development",
  title: "Research that answers",
  accent: "the next question.",
  intro:
    "Our R&D work spans preclinical safety, pharmacology, formulation, biotechnology and analytical science — connected by a simple principle: every study should reduce uncertainty about the next decision.",
  crumbs: [{ label: "Home", href: "/" }, { label: "Research & Development" }],
  image: "/images/research-development.jpg",
  primary: { href: "/contact/", label: "Discuss an R&D programme" },
  stats: [
    { value: "25+", label: "Years of research experience" },
    { value: "11", label: "Research focus areas" },
    { value: "50+", label: "Scientists and specialists" },
  ],
})}

<section class="section">
  <div class="container">
    <div class="split">
      <div data-reveal>
        ${eyebrow("Our R&D philosophy")}
        <h2>Good research changes what you do next</h2>
        <p class="lede">Data are only valuable if they alter a decision. That conviction shapes how we design studies: we start from the question, establish what evidence would answer it, and only then select methods.</p>
        <p>It also shapes what we refuse to do. A study that cannot support a conclusion — because it is underpowered, poorly controlled or measured with an unsuitable method — is not a useful result. We would rather discuss a better design than deliver an uninterpretable report.</p>
        <ul class="split__list">
          ${[
            "Study design agreed with the decision it must support",
            "Methods selected for the matrix, not from habit",
            "Interpretation written by the scientists who did the work",
            "Limitations stated as clearly as findings",
          ]
            .map((t) => `<li>${icon("check")}<span>${t}</span></li>`)
            .join("")}
        </ul>
      </div>
      <div class="split__media" data-reveal>
        <img src="/images/biotechnology.jpg" alt="Scientist pipetting samples in a molecular biology laboratory" loading="lazy" width="1184" height="880" style="aspect-ratio:4/3.4">
        <div class="split__badge">
          <strong>11</strong>
          <span>Research focus areas across the development lifecycle</span>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="section section--paper">
  <div class="container">
    <div class="section-head">
      ${eyebrow("Research themes")}
      <h2>Four connected research themes</h2>
      <p>Most programmes draw on more than one. Select a theme to see what it covers.</p>
    </div>
    <div data-tabs>
      <div class="tabs" role="tablist" aria-label="Research themes">
        ${tabs
          .map(
            (t, i) => `<button class="tab${i === 0 ? " is-active" : ""}" type="button" role="tab" aria-selected="${i === 0}" aria-controls="theme-${t.id}">${esc(t.label)}</button>`
          )
          .join("")}
      </div>
      ${tabs
        .map(
          (t, i) => `<div class="tab-panel${i === 0 ? " is-active" : ""}" id="theme-${t.id}" role="tabpanel">
        <div class="split" style="margin-top:32px;align-items:center">
          <div>
            <h3 style="font-size:1.5rem">${esc(t.heading)}</h3>
            <p style="color:var(--muted);line-height:1.75">${esc(t.text)}</p>
            <ul class="split__list">
              ${t.points.map((p) => `<li>${icon("check")}<span>${esc(p)}</span></li>`).join("")}
            </ul>
          </div>
          <div class="split__media"><img src="${t.image}" alt="${esc(t.alt)}" loading="lazy" width="1184" height="880" style="aspect-ratio:4/3"></div>
        </div>
      </div>`
        )
        .join("")}
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head">
      ${eyebrow("R&D capability map")}
      <h2>Eleven research focus areas</h2>
      <p>Each area can be engaged on its own or combined into a staged programme.</p>
    </div>
    <ul class="scope-list" style="margin-top:0">
      ${focusAreas
        .map(
          (f, i) => `<li>
        <span class="scope-list__num">${String(i + 1).padStart(2, "0")}</span>
        <span><b>${esc(f.title)}</b><span>${esc(f.text)}</span></span>
      </li>`
        )
        .join("")}
    </ul>
  </div>
</section>

<section class="section section--navy">
  <div class="container">
    <div class="section-head">
      ${eyebrow("From research to routine", true)}
      <h2>Research that transfers into practice</h2>
      <p>A method developed in research only creates value if it can be run, transferred and reviewed. We document methods so they survive the move from project to routine.</p>
    </div>
    ${processGrid()}
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head section-head--row">
      <div class="section-head__text">
        ${eyebrow("Connected services")}
        <h2>Where R&D meets delivery</h2>
        <p>The research themes above draw on specific service areas. Each has its own detail page covering scope and deliverables.</p>
      </div>
      <a class="link-arrow" href="/services/">All services ${icon("arrow-right")}</a>
    </div>
    ${serviceCards(undefined, true)}
  </div>
</section>

${ctaBand({
  title: "Planning a research programme?",
  text: "Share the candidate, product or question and we will outline a scientific route — including the studies that are genuinely necessary and those that are not.",
  primaryLabel: "Discuss your programme",
})}`;

export function researchPage(): string {
  return layout({
    active: "rnd",
    meta: {
      title: "Research & Development | Preclinical, PK/PD & Biotechnology | Prescrivio",
      description:
        "Prescrivio Solutions' R&D capabilities: preclinical research, toxicology, pharmacology, PK/PD, formulation development, biotherapeutics, molecular biology, nano-encapsulation and stability studies.",
      path: "/research-development/",
      image: "/images/research-development.jpg",
      keywords: ["contract research services", "preclinical research", "formulation development", "biotechnology research", "PK/PD studies"],
      schema: [
        { "@type": "CollectionPage", name: "Research and development", url: `${site.url}/research-development/` },
      ],
    },
    body,
  });
}
