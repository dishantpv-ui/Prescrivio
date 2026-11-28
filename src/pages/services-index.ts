import { layout, pageHero, ctaBand, eyebrow, sectionHead, accordion, button, icon, faqSchema } from "../lib/layout";
import { serviceCards, ticker, processGrid } from "../lib/components";
import { services } from "../data/services";
import { site } from "../data/site";

const faqs = [
  {
    q: "How do we know which service fits our project?",
    a: "Most programmes begin with a short technical conversation. We review the product, the stage of development, the question you need answered and any prior data, then recommend a scientific route. Where more than one service is relevant, we outline how they would sequence.",
  },
  {
    q: "Can a programme combine several service areas?",
    a: "Yes. Many projects draw on two or three capabilities — for example, analytical characterisation alongside toxicological assessment, or formulation work followed by stability testing. Combining them in one organisation reduces hand-offs and keeps interpretation consistent.",
  },
  {
    q: "Do you support early-stage companies without an established quality function?",
    a: "We do. Early-stage teams often need guidance on what documentation and study design will be expected later. We explain the requirements and build a programme that stands up when the data are reviewed externally.",
  },
  {
    q: "How are projects priced and scoped?",
    a: "Scope, methods, timelines and deliverables are agreed before work begins, and pricing follows from that scope. Where a programme has stages, we set out what is included at each stage so decisions can be made with full visibility.",
  },
  {
    q: "Do you work with clients outside the United Kingdom?",
    a: "Yes. We support national and international clients, and programmes are designed with reference to the requirements of the intended market. Time zones and communication preferences are agreed at kick-off.",
  },
];

const body = `${pageHero({
  eyebrow: "Our services",
  title: "Scientific services across the",
  accent: "development lifecycle.",
  intro:
    "Eight integrated capability areas spanning preclinical research, pharmacology, analytical chemistry, microbiology, biotechnology, formulation, device safety and nutraceuticals — delivered by one multidisciplinary team.",
  crumbs: [{ label: "Home", href: "/" }, { label: "Our Services" }],
  image: "/images/hero-laboratory.jpg",
  primary: { href: "/contact/", label: "Request a consultation" },
  stats: [
    { value: "08", label: "Service areas" },
    { value: "30+", label: "Specialist service lines" },
    { value: "1", label: "Scientific point of contact" },
  ],
})}

${ticker()}

<section class="section">
  <div class="container">
    <div class="section-head section-head--row">
      <div class="section-head__text">
        ${eyebrow("Explore capabilities")}
        <h2>Choose the capability closest to your question</h2>
        <p>Each service page sets out the scientific background, scope, applications, deliverables and the questions clients ask most often.</p>
      </div>
    </div>
    ${serviceCards(services, true)}
  </div>
</section>

<section class="section section--paper">
  <div class="container">
    <div class="section-head">
      ${eyebrow("How engagements work")}
      <h2>A structured start, whatever the service</h2>
      <p>The technical content changes by discipline. The way we begin does not.</p>
    </div>
    ${processGrid()}
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="split">
      <div data-reveal>
        ${eyebrow("Cross-service programmes")}
        <h2>One programme, several disciplines</h2>
        <p class="lede">Some questions cannot be answered inside a single service area. A leachables finding needs chemistry and toxicology; a reformulation needs formulation science and analytical stability work; a probiotic claim needs microbiology and manufacturing input.</p>
        <p>Because these capabilities sit in one organisation, the interpretation stays joined up. You receive one scientific view rather than several reports that need reconciling.</p>
        <ul class="split__list">
          ${[
            "Analytical chemistry + toxicology for impurity and leachables assessment",
            "Formulation development + stability testing for product launches",
            "Microbiology + manufacturing support for probiotic and supplement products",
            "Preclinical + pharmacology for candidate progression decisions",
          ]
            .map((t) => `<li>${icon("check")}<span>${t}</span></li>`)
            .join("")}
        </ul>
        ${button("/contact/", "Discuss a multi-disciplinary programme", "primary")}
      </div>
      <div class="split__media" data-reveal>
        <img src="/images/analytical-chemistry.jpg" alt="Analytical instrumentation in a pharmaceutical laboratory" loading="lazy" width="1184" height="880" style="aspect-ratio:4/3.4">
      </div>
    </div>
  </div>
</section>

<section class="section section--paper">
  <div class="container container--narrow">
    ${sectionHead({ eyebrow: "Common questions", title: "Working with Prescrivio" })}
    ${accordion(faqs, "services-faq")}
  </div>
</section>

${ctaBand({
  title: "Not sure where to start?",
  text: "Send us the product, the stage and the question. We will come back with a proposed scientific route and the capabilities it would involve.",
  primaryLabel: "Request a consultation",
})}`;

export function servicesIndexPage(): string {
  return layout({
    active: "services",
    meta: {
      title: "Scientific Services | Preclinical, Analytical & Pharmaceutical | Prescrivio",
      description:
        "Explore Prescrivio Solutions' eight scientific service areas: preclinical research and toxicology, pharmacology and DMPK, analytical chemistry, microbiology, pharmaceutical development, nutraceuticals, medical device safety and cosmetics.",
      path: "/services/",
      keywords: services.flatMap((s) => s.keywords.slice(0, 2)),
      schema: [
        {
          "@type": "CollectionPage",
          name: "Scientific services",
          url: `${site.url}/services/`,
          hasPart: services.map((s) => ({
            "@type": "Service",
            name: s.title,
            url: `${site.url}/services/${s.slug}/`,
          })),
        },
        faqSchema(faqs),
      ],
    },
    body,
  });
}
