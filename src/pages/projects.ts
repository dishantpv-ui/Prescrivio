import { layout, pageHero, ctaBand, eyebrow, icon, button } from "../lib/layout";
import { caseCards } from "../lib/components";
import { projects } from "../data/projects";
import { site } from "../data/site";

const tags = [
  { key: "all", label: "All projects" },
  { key: "preclinical", label: "Preclinical" },
  { key: "toxicology", label: "Toxicology" },
  { key: "pharmaceutical", label: "Pharmaceutical" },
  { key: "analytical", label: "Analytical" },
  { key: "device", label: "Medical device" },
  { key: "nutraceutical", label: "Nutraceutical" },
  { key: "microbiology", label: "Microbiology" },
];

const body = `${pageHero({
  eyebrow: "Projects & case studies",
  title: "Scientific problems,",
  accent: "documented outcomes.",
  intro:
    "Selected programmes showing how requirements were translated into study design, what was difficult, and what the client received. Client identities and proprietary details are withheld.",
  crumbs: [{ label: "Home", href: "/" }, { label: "Projects" }],
  image: "/images/formulation.jpg",
  primary: { href: "/contact/", label: "Discuss a similar project" },
  stats: [
    { value: "06", label: "Published case studies" },
    { value: "06", label: "Industry contexts" },
    { value: "100%", label: "Anonymised by default" },
  ],
})}

<section class="section">
  <div class="container">
    <div class="section-head section-head--row">
      <div class="section-head__text">
        ${eyebrow("Selected work")}
        <h2>How the science was applied</h2>
        <p>Each case study follows the same structure: background, requirement, scientific challenge, scope, approach and outcome. Where a detail would identify the client, it has been generalised.</p>
      </div>
      <span class="muted" style="font-size:.8rem" data-filter-count>6 results</span>
    </div>

    <div data-filter-group>
      <div class="chips" style="margin-bottom:28px" role="group" aria-label="Filter projects">
        ${tags
          .map(
            (t, i) =>
              `<button class="chip${i === 0 ? " is-active" : ""}" type="button" data-filter="${t.key}" aria-pressed="${i === 0}">${esc(t.label)}</button>`
          )
          .join("")}
      </div>
      ${caseCards(projects)}
    </div>

    <div style="margin-top:36px;padding:22px 24px;border:1px dashed var(--line-strong);border-radius:12px;display:flex;gap:16px;align-items:flex-start;background:var(--paper)" data-reveal>
      <span style="color:var(--teal-600);flex:none">${icon("lock")}</span>
      <p style="font-size:.85rem;color:var(--muted);margin:0;line-height:1.65"><strong style="color:var(--ink)">Confidentiality note.</strong> All case studies are anonymised. Client names, compounds, study data and proprietary methods are not disclosed without written permission. Where a client has approved a reference, it is provided directly during a commercial discussion rather than published here.</p>
    </div>
  </div>
</section>

<section class="section section--navy">
  <div class="container">
    <div class="split">
      <div>
        ${eyebrow("What a case study cannot show", true)}
        <h2>The work behind the summary</h2>
        <p style="color:rgba(255,255,255,.65)">A one-page summary cannot convey the design discussions, the failed conditions, the amended sampling plan or the internal review that turned a dataset into a conclusion. Those are the parts that determine whether a programme succeeds.</p>
        <p style="color:rgba(255,255,255,.65)">If a case study here resembles your situation, the most useful next step is a technical conversation about your constraints — not a request for the same study.</p>
        ${button("/contact/", "Talk through your project", "white")}
      </div>
      <div style="display:grid;gap:12px">
        ${[
          ["Anonymised by design", "Client identity and proprietary detail removed before publication."],
          ["Written by the team", "Case studies describe work our scientists actually delivered."],
          ["Honest about difficulty", "Challenges are included, not edited out of the narrative."],
        ]
          .map(
            (c) => `<div style="border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:20px 22px">
            <h3 style="color:#fff;font-size:.98rem;margin-bottom:6px">${esc(c[0])}</h3>
            <p style="color:rgba(255,255,255,.55);font-size:.83rem;margin:0;line-height:1.6">${esc(c[1])}</p>
          </div>`
          )
          .join("")}
      </div>
    </div>
  </div>
</section>

${ctaBand({
  title: "Have a comparable scientific challenge?",
  text: "Describe the product, the stage and the obstacle. We will tell you how we would approach it — and whether it is a good fit for our capabilities.",
  primaryLabel: "Request a technical discussion",
})}`;

function esc(v: string): string {
  return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function projectsPage(): string {
  return layout({
    active: "projects",
    meta: {
      title: "Projects & Case Studies | Scientific Programmes | Prescrivio Solutions",
      description:
        "Anonymised case studies from Prescrivio Solutions: preclinical safety packages, reformulation, leachables investigations, probiotic stability, analytical method transfer and botanical standardisation.",
      path: "/projects/",
      image: "/images/formulation.jpg",
      keywords: ["CRO case studies", "preclinical study case study", "analytical method transfer", "leachables case study"],
      schema: [{ "@type": "CollectionPage", name: "Projects and case studies", url: `${site.url}/projects/` }],
    },
    body,
  });
}
