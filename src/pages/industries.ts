import { layout, pageHero, ctaBand, eyebrow, sectionHead, icon, button } from "../lib/layout";
import { industries } from "../data/industries";
import { serviceBySlug } from "../data/services";
import { sectorList, site } from "../data/site";
import { flag, type FlagCode } from "../lib/flags";

const markets: { name: string; code: FlagCode }[] = [
  { name: "United Kingdom", code: "gb" },
  { name: "United States", code: "us" },
  { name: "Europe", code: "eu" },
  { name: "Singapore", code: "sg" },
  { name: "India", code: "in" },
  { name: "Global", code: "global" },
];

const body = `${pageHero({
  eyebrow: "Industries we serve",
  title: "Sector-specific science,",
  accent: "shared scientific standards.",
  intro:
    "Pharmaceutical, biotechnology, medical device, nutraceutical, agrochemical, cosmetic, chemical, food and environmental organisations work with us because the programme is shaped around their product and market — not around a standard test menu.",
  crumbs: [{ label: "Home", href: "/" }, { label: "Industries We Serve" }],
  image: "/images/biotechnology.jpg",
  primary: { href: "/contact/", label: "Discuss your sector" },
})}

<div class="subnav-wrap">
  <div class="container">
    <nav class="subnav" aria-label="Industries">
      ${industries.map((i) => `<a href="#${i.slug}">${esc(i.short)}</a>`).join("")}
      <div class="subnav__cta"><a class="btn btn--primary btn--sm" href="/contact/">Talk to our team ${icon("arrow-right")}</a></div>
    </nav>
  </div>
</div>

<section class="section section--tight">
  <div class="container">
    <div class="section-head section-head--row">
      <div class="section-head__text">
        ${eyebrow("Sector experience")}
        <h2>Nine sectors. One scientific approach.</h2>
        <p>The scientific principles do not change between industries; the constraints do. Below is how we apply our capabilities in each sector.</p>
      </div>
      <div class="chips">
        ${sectorList.slice(0, 6).map((s) => `<span class="chip" style="cursor:default">${esc(s)}</span>`).join("")}
      </div>
    </div>

    <div class="grid grid--2" style="gap:22px">
      ${industries
        .map(
          (ind, i) => `<article class="card" id="${ind.slug}" style="padding:30px;scroll-margin-top:calc(var(--header-h) + 70px)" data-reveal>
          <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:16px">
            <span class="industry-card__icon" style="margin-bottom:0">${icon(ind.icon)}</span>
            <span class="card__kicker" style="margin:0">${String(i + 1).padStart(2, "0")} / 09</span>
          </div>
          <h2 style="font-size:1.35rem;margin:20px 0 10px">${esc(ind.name)}</h2>
          <p style="font-size:.9rem;color:var(--muted);line-height:1.7">${esc(ind.challenge)}</p>
          <ul class="split__list" style="margin-top:18px;gap:9px">
            ${ind.points.map((p) => `<li style="font-size:.87rem">${icon("check")}<span>${esc(p)}</span></li>`).join("")}
          </ul>
          <div style="margin-top:22px;padding-top:18px;border-top:1px solid var(--line)">
            <span style="font-size:.68rem;letter-spacing:.12em;text-transform:uppercase;color:var(--muted-light);font-weight:600">Relevant services</span>
            <div class="chips" style="margin-top:10px">
              ${ind.services
                .map((slug) => {
                  const svc = serviceBySlug(slug);
                  return `<a class="chip" href="/services/${svc.slug}/">${esc(svc.navShort)}</a>`;
                })
                .join("")}
            </div>
          </div>
        </article>`
        )
        .join("")}
    </div>
  </div>
</section>

<section class="section section--navy">
  <div class="container">
    <div class="split">
      <div>
        ${eyebrow("International clients", true)}
        <h2>Supporting organisations across markets</h2>
        <p style="color:rgba(255,255,255,.65);max-width:52ch">We work with national and international clients, from established manufacturers to emerging biotechnology companies. Programmes are designed with reference to the technical expectations of the intended market, and communication is planned around your team's time zone.</p>
        <div class="grid grid--3" style="margin-top:28px;gap:14px">
          ${markets
            .map(
              (m) => `<div class="market-card">
              ${flag(m.code)}<span>${esc(m.name)}</span>
            </div>`
            )
            .join("")}
        </div>
      </div>
      <div>
        <div class="side-card side-card--dark" style="padding:30px">
          <h3>Working across borders?</h3>
          <p>Tell us the target market at the start. It changes the study design, the analytical expectations and the documentation we prepare.</p>
          <a class="btn btn--white btn--block" href="/contact/" style="margin-top:18px">Discuss your requirement ${icon("arrow-right")}</a>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container container--narrow" style="text-align:center">
    ${eyebrow("Your sector not listed?")}
    <h2>If the science fits, we will tell you honestly</h2>
    <p class="lede" style="color:var(--muted)">We describe only the capabilities we can actually deliver. If your requirement falls outside our scope, we will say so rather than stretch a service description.</p>
    <div style="margin-top:24px;display:flex;justify-content:center;gap:12px;flex-wrap:wrap">
      ${button("/services/", "Explore services", "primary")}
      ${button("/contact/", "Ask a question", "ghost", null)}
    </div>
  </div>
</section>

${ctaBand()}`;

function esc(v: string): string {
  return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function industriesPage(): string {
  return layout({
    active: "industries",
    meta: {
      title: "Industries We Serve | Pharmaceutical, Biotech, Medical Device | Prescrivio",
      description:
        "Scientific research and testing support for pharmaceutical, biotechnology, medical device, nutraceutical, agrochemical, cosmetic, chemical, food and environmental organisations.",
      path: "/industries/",
      image: "/images/biotechnology.jpg",
      keywords: ["pharmaceutical testing services", "biotech CRO", "medical device biocompatibility", "nutraceutical testing", "environmental testing laboratory"],
      schema: [
        {
          "@type": "CollectionPage",
          name: "Industries we serve",
          url: `${site.url}/industries/`,
        },
      ],
    },
    body,
  });
}
