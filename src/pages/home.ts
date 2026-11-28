import { layout, button, eyebrow, ctaBand, sectionHead, icon } from "../lib/layout";
import { statStrip, ticker, capabilityExplorer, programmePathway, whyGrid, industryGrid, processGrid, insightCards, statsBand } from "../lib/components";
import { site, trustPoints } from "../data/site";
import { services } from "../data/services";
import { articles } from "../data/insights";

const molecule = `<svg class="hero__molecule" viewBox="0 0 800 800" fill="none" aria-hidden="true">
  <g stroke="rgba(143,196,255,.45)" stroke-width="1">
    <path d="M120 180 300 90 470 190 430 380 240 410z"/>
    <path d="M470 190 640 120 720 300 620 450 430 380"/>
    <path d="M240 410 300 590 480 640 620 450"/>
    <path d="M300 90 240 410M720 300 620 450M480 640 620 450"/>
  </g>
  <g fill="rgba(111,227,214,.55)">
    <circle cx="120" cy="180" r="3.4"/><circle cx="300" cy="90" r="3.4"/><circle cx="470" cy="190" r="3.4"/>
    <circle cx="430" cy="380" r="3.4"/><circle cx="240" cy="410" r="3.4"/><circle cx="640" cy="120" r="3.4"/>
    <circle cx="720" cy="300" r="3.4"/><circle cx="620" cy="450" r="3.4"/><circle cx="300" cy="590" r="3.4"/>
    <circle cx="480" cy="640" r="3.4"/>
  </g>
</svg>`;

const hero = `<section class="hero">
  <div class="hero__bg"><img src="/images/hero-laboratory.jpg" alt="Scientists working in a modern pharmaceutical research laboratory" fetchpriority="high" width="1392" height="752"></div>
  <div class="hero__scrim"></div>
  ${molecule}
  <div class="container hero__inner">
    <div class="hero__content">
      <span class="hero__badge"><b>Scientific partner</b> Preclinical · Analytical · Development</span>
      <h1>Advancing science. Enabling innovation.<span class="accent">Delivering scientific solutions.</span></h1>
      <p class="hero__lede">Prescrivio Solution’s Ltd. provides multidisciplinary scientific research, preclinical, pharmaceutical and biotechnology services to support organisations across the product development lifecycle.</p>
      <p class="hero__lede">With 50+ professionals and 25+ years of industry experience, we partner with national and international organisations to address complex scientific and technical challenges.</p>
      <div class="hero__actions">
        <a class="btn btn--primary btn--lg" href="/services/">Explore our services ${icon("arrow-right")}</a>
        <a class="btn btn--light btn--lg" href="/contact/">Discuss your project ${icon("arrow-up-right")}</a>
      </div>
      <div class="hero__trust">
        ${trustPoints.map((t) => `<span>${icon("check-circle")}${t}</span>`).join("")}
      </div>
    </div>
    <aside class="hero__panel" aria-label="Scientific service areas">
      <div class="hero__panel-title"><span>Capability map</span>${icon("layers")}</div>
      <ul>
        ${services
          .slice(0, 6)
          .map((s) => `<li><a href="/services/${s.slug}/">${s.navShort}${icon("arrow-up-right")}</a></li>`)
          .join("")}
      </ul>
      <a class="link-arrow link-arrow--light" style="margin-top:16px" href="/services/">All eight capabilities ${icon("arrow-right")}</a>
    </aside>
  </div>
</section>`;

const intro = `<section class="section">
  <div class="container">
    <div class="split">
      <div class="split__media" data-reveal>
        <div class="split__frame" aria-hidden="true"></div>
        <img src="/images/team-laboratory.jpg" alt="Prescrivio scientists reviewing analytical data together" loading="lazy" width="1184" height="880">
        <div class="split__badge">
          <strong>25+</strong>
          <span>Years supporting scientific research and development</span>
        </div>
      </div>
      <div data-reveal>
        ${eyebrow("Who we are")}
        <h2>Your trusted partner in scientific research &amp; development</h2>
        <p class="lede">Prescrivio Solution’s Ltd. is a multidisciplinary scientific research and pharmaceutical services organisation. We bring together scientific expertise, technical capability and practical industry knowledge to support clients throughout different stages of research and product development.</p>
        <p>Our capabilities span early-stage research and preclinical investigation through analytical testing, formulation development, manufacturing support, biological evaluation and specialised scientific assessment. Clients work with one scientific partner across disciplines — reducing hand-offs without reducing rigour.</p>
        <ul class="split__list">
          ${[
            "Multidisciplinary teams across preclinical, analytical, microbiology, formulation and quality",
            "National and international client base across regulated and emerging markets",
            "Project-focused execution with a named scientific contact",
          ]
            .map((t) => `<li>${icon("check")}<span>${t}</span></li>`)
            .join("")}
        </ul>
        <blockquote class="pullquote">“Our commitment is to combine scientific knowledge, technical expertise and quality-focused execution to help our clients advance their research and development objectives.”</blockquote>
        <a class="btn btn--ghost" href="/about/">More about Prescrivio ${icon("arrow-right")}</a>
      </div>
    </div>
  </div>
</section>`;

const capabilities = `<section class="section section--paper" id="capabilities">
  <div class="container">
    <div class="section-head section-head--row">
      <div class="section-head__text">
        ${eyebrow("Core capabilities")}
        <h2>Eight integrated capabilities. One scientific partner.</h2>
        <p>From first safety questions to analytical release testing and trial batch development — select a capability to see how it fits a programme.</p>
      </div>
      <a class="btn btn--ghost" href="/services/">View all services ${icon("arrow-right")}</a>
    </div>
    ${capabilityExplorer()}
  </div>
</section>`;

const pathway = `<section class="section">
  <div class="container">
    <div class="section-head section-head--row">
      <div class="section-head__text">
        ${eyebrow("Programme pathway")}
        <h2>One route through the programme, stage by stage</h2>
        <p>Select a stage to see what happens, what you receive and where it leads. Every programme is scoped to the product and the decision behind it.</p>
      </div>
      <a class="link-arrow" href="/research-development/">Our research approach ${icon("arrow-right")}</a>
    </div>
    ${programmePathway()}
  </div>
</section>`;

const why = `<section class="section section--navy">
  <div class="container">
    <div class="section-head" style="max-width:800px">
      ${eyebrow("Why Prescrivio", true)}
      <h2>Chosen for scientific depth, retained for delivery</h2>
      <p>Clients work with us because the science is sound, the communication is clear and the programme is planned around their decision — not around a fixed service menu.</p>
    </div>
    ${whyGrid()}
    <div style="margin-top:38px;display:flex;gap:14px;flex-wrap:wrap">
      ${button("/about/", "About our organisation", "light", "arrow-right")}
      ${button("/quality-compliance/", "Our approach to quality", "light", null)}
    </div>
  </div>
</section>`;

const industriesSection = `<section class="section">
  <div class="container">
    <div class="section-head section-head--row">
      <div class="section-head__text">
        ${eyebrow("Industries we serve")}
        <h2>Sector-specific science, not generic testing</h2>
        <p>Each industry brings its own constraints — contact route, claim basis, regulatory expectation and timeline. Our programmes are shaped accordingly.</p>
      </div>
      <a class="link-arrow" href="/industries/">Explore industries ${icon("arrow-right")}</a>
    </div>
    ${industryGrid()}
  </div>
</section>`;

const numbers = `<section class="section section--tight" style="background:var(--navy-950)">
  <div class="container">
    <div style="display:flex;align-items:end;justify-content:space-between;gap:20px;flex-wrap:wrap;margin-bottom:30px">
      <div>
        ${eyebrow("At a glance", true)}
        <h2 style="color:#fff;margin:0;max-width:22ch">A team built for multidisciplinary work</h2>
      </div>
      <p style="color:rgba(255,255,255,.55);max-width:38ch;margin:0;font-size:.9rem">Additional project, client and country statistics will be published once verified by the company.</p>
    </div>
    ${statsBand()}
  </div>
</section>`;

const approachSection = `<section class="section">
  <div class="container">
    <div class="section-head">
      ${eyebrow("Our approach")}
      <h2>A clear route from question to report</h2>
      <p>Six stages that keep the scientific objective visible from the first conversation to the final deliverable.</p>
    </div>
    ${processGrid()}
  </div>
</section>`;

const insightsSection = `<section class="section section--paper">
  <div class="container">
    <div class="section-head section-head--row">
      <div class="section-head__text">
        ${eyebrow("Knowledge centre")}
        <h2>Notes from the laboratory</h2>
        <p>Technical articles on preclinical science, analytical method design and product development — written by the team doing the work.</p>
      </div>
      <a class="link-arrow" href="/insights/">All articles ${icon("arrow-right")}</a>
    </div>
    ${insightCards(articles.slice(0, 3))}
  </div>
</section>`;

export function homePage(): string {
  return layout({
    active: "home",
    meta: {
      title: "Prescrivio Solution’s Ltd. | Scientific Research, Pharmaceutical & Biotechnology Services",
      description:
        "Multidisciplinary scientific research, preclinical, pharmaceutical and biotechnology services. 50+ professionals, 25+ years of industry experience supporting national and international clients.",
      path: "/",
      keywords: [
        "preclinical research services",
        "pharmaceutical analytical testing",
        "contract research organisation",
        "biotechnology research services",
        "pharmacokinetic studies",
      ],
      schema: [
        {
          "@type": "WebPage",
          "@id": `${site.url}/#webpage`,
          url: site.url,
          name: "Prescrivio Solution’s Ltd.",
          isPartOf: { "@id": `${site.url}/#website` },
          about: { "@id": `${site.url}/#organization` },
        },
      ],
    },
    body: `${hero}${statStrip()}${ticker()}${intro}${capabilities}${pathway}${why}${industriesSection}${numbers}${approachSection}${insightsSection}${ctaBand()}`,
  });
}
