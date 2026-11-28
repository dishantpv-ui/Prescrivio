import { layout, pageHero, ctaBand, eyebrow, icon, button } from "../lib/layout";
import { getProject, projects } from "../data/projects";
import { site } from "../data/site";

function esc(v: string): string {
  return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function projectDetailPage(slug: string): string {
  const p = getProject(slug);
  if (!p) throw new Error(`Unknown project: ${slug}`);
  const more = projects.filter((x) => x.slug !== p.slug).slice(0, 2);

  const body = `${pageHero({
    eyebrow: `${p.sector} · Case study`,
    title: p.title,
    intro: p.summary,
    crumbs: [{ label: "Home", href: "/" }, { label: "Projects", href: "/projects/" }, { label: "Case study" }],
    image: p.image,
    primary: { href: "/contact/", label: "Discuss a similar project" },
  })}

  <section class="section">
    <div class="container">
      <div class="layout-sidebar">
        <div>
          <div class="prose">
            <h2>Project background</h2>
            <p>${esc(p.background)}</p>
            <h2>Client requirement</h2>
            <p>${esc(p.requirement)}</p>
            <h2>The scientific challenge</h2>
            <p>${esc(p.challenge)}</p>
          </div>

          <div style="margin-top:44px">
            ${eyebrow("Scope of work")}
            <h2 style="font-size:1.6rem">What the programme included</h2>
            <ul class="split__list" style="margin-top:18px">
              ${p.scope.map((s) => `<li>${icon("check")}<span>${esc(s)}</span></li>`).join("")}
            </ul>
          </div>

          <div style="margin-top:44px">
            ${eyebrow("Approach & methodology")}
            <h2 style="font-size:1.6rem">How we worked</h2>
            <ul class="scope-list">
              ${p.approach
                .map(
                  (a, i) => `<li><span class="scope-list__num">${String(i + 1).padStart(2, "0")}</span><span><span>${esc(a)}</span></span></li>`
                )
                .join("")}
            </ul>
          </div>

          <div style="margin-top:44px;padding:28px;background:var(--paper);border:1px solid var(--line);border-radius:14px">
            ${eyebrow("Outcome & deliverables")}
            <h2 style="font-size:1.5rem;margin-bottom:18px">What the client received</h2>
            <ul class="split__list" style="margin:0">
              ${p.outcome.map((o) => `<li>${icon("check-circle")}<span>${esc(o)}</span></li>`).join("")}
            </ul>
          </div>

          <div style="margin-top:30px;display:flex;gap:12px;flex-wrap:wrap">
            ${button("/contact/", "Discuss a similar programme", "primary")}
            ${button("/projects/", "Back to projects", "ghost", null)}
          </div>
        </div>

        <aside class="sidebar">
          <div class="side-card">
            <h3>Project facts</h3>
            <div style="display:grid;gap:14px;margin-top:6px">
              ${p.facts
                .map(
                  (f) => `<div style="border-top:1px solid var(--line);padding-top:10px">
                <span style="font-size:.68rem;letter-spacing:.1em;text-transform:uppercase;color:var(--muted-light);display:block">${esc(f.label)}</span>
                <b style="font-size:.88rem;font-weight:500;color:var(--ink);display:block;margin-top:4px">${esc(f.value)}</b>
              </div>`
                )
                .join("")}
              <div style="border-top:1px solid var(--line);padding-top:10px">
                <span style="font-size:.68rem;letter-spacing:.1em;text-transform:uppercase;color:var(--muted-light);display:block">Service area</span>
                <b style="font-size:.88rem;font-weight:500;color:var(--ink);display:block;margin-top:4px">${esc(p.service)}</b>
              </div>
            </div>
          </div>
          <div class="side-card side-card--dark">
            <h3>Your project stays confidential</h3>
            <p>We are happy to put a confidentiality agreement in place before any technical detail is shared.</p>
            <a class="btn btn--white btn--block" href="/contact/">Start a conversation ${icon("arrow-right")}</a>
          </div>
          <div class="side-card">
            <h3>More case studies</h3>
            <ul class="side-links">
              ${more.map((m) => `<li><a href="/projects/${m.slug}/">${esc(m.sector)}: ${esc(m.title.split(" ").slice(0, 5).join(" "))}… ${icon("arrow-right")}</a></li>`).join("")}
              <li><a href="/projects/">All projects ${icon("arrow-right")}</a></li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  </section>

  ${ctaBand({
    title: "A comparable challenge in your programme?",
    text: "Every project here began with uncertainty. A short technical conversation is usually enough to establish whether we can help and how we would start.",
    primaryLabel: "Request a technical discussion",
  })}`;

  return layout({
    active: "projects",
    meta: {
      title: `${p.title} | Prescrivio Case Study`,
      description: p.summary.slice(0, 158),
      path: `/projects/${p.slug}/`,
      image: p.image,
      type: "article",
      schema: [
        {
          "@type": "Article",
          headline: p.title,
          description: p.summary,
          articleSection: p.sector,
          author: { "@type": "Organization", name: site.legalName },
          publisher: { "@id": `${site.url}/#organization` },
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: site.url },
            { "@type": "ListItem", position: 2, name: "Projects", item: `${site.url}/projects/` },
            { "@type": "ListItem", position: 3, name: p.title, item: `${site.url}/projects/${p.slug}/` },
          ],
        },
      ],
    },
    body,
  });
}
