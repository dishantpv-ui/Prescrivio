import {
  layout,
  pageHero,
  ctaBand,
  eyebrow,
  sectionHead,
  icon,
  button,
  esc,
  EXPERTISE_LINKS,
} from "../lib/layout";
import { industries } from "../data/industries";
import { projects } from "../data/projects";
import { articles } from "../data/insights";
import { site } from "../data/site";

interface PillarDetail {
  count: string;
  cta: string;
  points: string[];
}

const detail: Record<string, PillarDetail> = {
  "/industries/": {
    count: `${industries.length} sectors`,
    cta: "Explore industries",
    points: [
      "Pharmaceutical, biotechnology and medical device",
      "Nutraceutical, food, cosmetic and agrochemical",
      "Chemical and environmental programmes",
    ],
  },
  "/research-development/": {
    count: "8 service areas",
    cta: "Explore research & development",
    points: [
      "Preclinical safety and toxicology",
      "Pharmacology, DMPK and PK/PD",
      "Formulation, analytical and microbiology",
    ],
  },
  "/quality-compliance/": {
    count: "Method to record",
    cta: "Explore quality & compliance",
    points: [
      "Documented methods and traceable data",
      "Review, verification and reporting discipline",
      "Regulatory expectations discussed honestly",
    ],
  },
  "/projects/": {
    count: `${projects.length} case studies`,
    cta: "Explore projects",
    points: [
      "The question, constraints and study design",
      "What was done, in what order, and why",
      "The evidence produced and its limitations",
    ],
  },
  "/insights/": {
    count: `${articles.length} articles`,
    cta: "Explore insights",
    points: [
      "Preclinical, toxicology and PK/PD notes",
      "Analytical, microbiology and device topics",
      "Written by the scientific team, without hype",
    ],
  },
};

const body = `${pageHero({
  eyebrow: "Expertise",
  title: "One scientific partner,",
  accent: "five connected disciplines.",
  intro:
    "Industry context, research and development, quality discipline, delivered projects and published scientific thinking are one connected view of how we work — brought together here under a single heading rather than spread across the menu.",
  crumbs: [{ label: "Home", href: "/" }, { label: "Expertise" }],
  image: "/images/research-development.jpg",
  primary: { href: "/contact/", label: "Discuss your programme" },
  stats: [
    { value: String(industries.length), label: "Industry sectors" },
    { value: String(projects.length), label: "Case studies" },
    { value: String(articles.length), label: "Technical articles" },
  ],
})}

<section class="section">
  <div class="container">
    ${sectionHead({
      eyebrow: "What sits here",
      title: "Five pages, one view of the science",
      text: "Each area below has its own detail. Read together, they show how a question becomes a designed study, a documented result and, finally, something worth writing down.",
    })}
    <div class="grid grid--2" style="gap:22px;margin-top:34px">
      ${EXPERTISE_LINKS.map((l, i) => {
        const d = detail[l.href];
        return `<article class="card" style="padding:30px;display:flex;flex-direction:column" data-reveal>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:16px">
            <span class="industry-card__icon" style="margin:0">${icon(l.icon)}</span>
            <span class="card__kicker" style="margin:0">${String(i + 1).padStart(2, "0")} · ${esc(d.count)}</span>
          </div>
          <h2 style="font-size:1.35rem;margin:20px 0 10px">${esc(l.title)}</h2>
          <p style="font-size:.92rem;color:var(--muted);line-height:1.7">${esc(l.text)}</p>
          <ul class="split__list" style="margin-top:16px;gap:9px">
            ${d.points.map((p) => `<li style="font-size:.87rem">${icon("check")}<span>${esc(p)}</span></li>`).join("")}
          </ul>
          <div style="margin-top:auto;padding-top:22px">
            <a class="link-arrow" href="${l.href}">${esc(d.cta)} ${icon("arrow-right")}</a>
          </div>
        </article>`;
      }).join("")}
    </div>
  </div>
</section>

<section class="section section--navy">
  <div class="container">
    <div class="split">
      <div>
        ${eyebrow("How the five connect", true)}
        <h2>The sector sets the question. Quality proves the answer.</h2>
        <p style="color:rgba(255,255,255,.65);max-width:52ch">A single programme usually touches every area on this page. The industry decides the constraints, research and development designs around them, quality keeps the record defensible, the project record shows what was actually delivered, and the knowledge centre explains the thinking in public.</p>
        <div class="grid grid--2" style="margin-top:28px;gap:14px">
          ${[
            ["Context", "Market, product class and intended use shape the study design."],
            ["Design", "Preclinical, analytical and formulation work planned in sequence."],
            ["Evidence", "Documented methods, review and reporting that can be defended."],
            ["Explanation", "Plain-language technical writing for the next decision-maker."],
          ]
            .map(
              ([title, text]) => `<div style="border:1px solid rgba(255,255,255,.14);border-radius:10px;padding:16px 18px">
              <span style="display:block;font-size:.72rem;letter-spacing:.12em;text-transform:uppercase;color:#7fe6da;font-weight:600">${esc(title)}</span>
              <span style="display:block;margin-top:7px;font-size:.87rem;color:rgba(255,255,255,.72);line-height:1.6">${esc(text)}</span>
            </div>`
            )
            .join("")}
        </div>
      </div>
      <div>
        <div class="side-card side-card--dark" style="padding:30px">
          <h3>Not sure where your requirement fits?</h3>
          <p>Describe the product, the stage and the decision you need to make. We will tell you which of these areas applies — and if it falls outside our scope, we will say so.</p>
          <a class="btn btn--white btn--block" href="/contact/" style="margin-top:18px">Talk to our scientific team ${icon("arrow-right")}</a>
          <a class="btn btn--light btn--block" href="/book/" style="margin-top:10px">Book a meeting ${icon("arrow-right")}</a>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container container--narrow" style="text-align:center">
    ${eyebrow("Start anywhere")}
    <h2>Pick the lens closest to your question</h2>
    <p class="lede" style="color:var(--muted)">Most clients arrive through one of these pages and end up somewhere else. That is usually the right outcome — the science rarely sits in a single category.</p>
    <div style="margin-top:24px;display:flex;justify-content:center;gap:12px;flex-wrap:wrap">
      ${button("/services/", "Explore our services", "primary")}
      ${button("/contact/", "Ask a question", "ghost", null)}
    </div>
  </div>
</section>

${ctaBand({
  title: "Have a programme that spans more than one discipline?",
  text: "Tell us the product and the decision you need to make. We will assemble the relevant scientific, analytical and quality input around it — with one point of contact.",
})}`;

export function expertisePage(): string {
  return layout({
    active: "expertise",
    meta: {
      title: "Expertise | Industries, R&D, Quality, Projects & Insights | Prescrivio",
      description:
        "Prescrivio's expertise in one place: the industries we serve, research and development, quality and compliance, delivered projects and the scientific knowledge centre.",
      path: "/expertise/",
      image: "/images/research-development.jpg",
      keywords: [
        "pharmaceutical CRO expertise",
        "scientific research services",
        "biotech development partner",
        "quality compliance laboratory",
        "preclinical case studies",
      ],
      schema: [
        {
          "@type": "CollectionPage",
          name: "Expertise at Prescrivio Solutions",
          url: `${site.url}/expertise/`,
          hasPart: EXPERTISE_LINKS.map((l) => ({
            "@type": "WebPage",
            name: l.title,
            url: `${site.url}${l.href}`,
          })),
        },
      ],
    },
    body,
  });
}
