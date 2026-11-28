import { layout, pageHero, eyebrow, icon, button } from "../lib/layout";
import { insightCards } from "../lib/components";
import { articles } from "../data/insights";
import { site } from "../data/site";

const topics = ["Preclinical Research", "Toxicology", "DMPK & PK/PD", "Biotechnology", "Analytical Chemistry", "Microbiology", "Nutraceutical Research", "Medical Device"];

const body = `${pageHero({
  eyebrow: "Knowledge centre",
  title: "Scientific notes,",
  accent: "written by the team.",
  intro:
    "Practical articles on preclinical design, analytical methods, formulation and biological evaluation — explaining how the science actually works, including its limitations.",
  crumbs: [{ label: "Home", href: "/" }, { label: "Insights" }],
  image: "/images/research-development.jpg",
  primary: { href: "/contact/", label: "Ask our scientists" },
  stats: [
    { value: String(articles.length), label: "Technical articles" },
    { value: "8", label: "Topic areas" },
    { value: "No hype", label: "Evidence-led writing" },
  ],
})}

<section class="section">
  <div class="container">
    <div class="section-head section-head--row">
      <div class="section-head__text">
        ${eyebrow("Latest articles")}
        <h2>Technical reading for development teams</h2>
        <p>Each article is written to be useful to a scientist or project lead — specific about method, honest about uncertainty.</p>
      </div>
      <a class="link-arrow" href="/services/">Explore our services ${icon("arrow-right")}</a>
    </div>
    ${insightCards(articles, true)}
  </div>
</section>

<section class="section section--paper">
  <div class="container">
    <div class="split">
      <div>
        ${eyebrow("Topics we cover")}
        <h2>Knowledge across the development lifecycle</h2>
        <p style="color:var(--muted);max-width:52ch">Our writing follows the questions clients bring us. If you would like a topic covered, tell us — it is usually the fastest way to get a useful article.</p>
        <div class="chips" style="margin-top:22px">
          ${topics.map((t) => `<span class="chip" style="cursor:default">${esc(t)}</span>`).join("")}
        </div>
      </div>
      <div class="side-card side-card--dark" style="padding:30px">
        <span class="eyebrow eyebrow--light">Scientific discussion</span>
        <h2 style="color:#fff;font-size:1.5rem">Need an answer specific to your programme?</h2>
        <p>Articles explain general principles. Your matrix, molecule and market introduce constraints that general guidance cannot resolve. Our team can discuss the specifics under confidentiality.</p>
        <a class="btn btn--white btn--block" href="/contact/" style="margin-top:16px">Talk to our scientific team ${icon("arrow-right")}</a>
      </div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container container--narrow" style="text-align:center">
    ${eyebrow("Stay informed")}
    <h2>New articles, when they are worth reading</h2>
    <p class="lede" style="color:var(--muted)">We publish when there is something useful to say rather than to a schedule. If you would like to be told about new technical notes, get in touch and we will add you to the list.</p>
    <div style="margin-top:24px;display:flex;justify-content:center;gap:12px;flex-wrap:wrap">
      ${button("/contact/", "Join the mailing list", "primary")}
      ${button("/projects/", "See project experience", "ghost", null)}
    </div>
  </div>
</section>`;

function esc(v: string): string {
  return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function insightsPage(): string {
  return layout({
    active: "insights",
    meta: {
      title: "Knowledge Centre | Scientific Articles | Prescrivio Solutions",
      description:
        "Technical articles on preclinical research, toxicology, PK/PD, analytical chemistry, biotechnology, medical device safety and nutraceutical development.",
      path: "/insights/",
      image: "/images/research-development.jpg",
      keywords: ["preclinical research articles", "toxicology insights", "analytical chemistry blog", "PK/PD explained"],
      schema: [
        {
          "@type": "Blog",
          name: "Prescrivio Knowledge Centre",
          url: `${site.url}/insights/`,
          blogPost: articles.map((a) => ({
            "@type": "BlogPosting",
            headline: a.title,
            url: `${site.url}/insights/${a.slug}/`,
            datePublished: a.dateISO,
          })),
        },
      ],
    },
    body,
  });
}
