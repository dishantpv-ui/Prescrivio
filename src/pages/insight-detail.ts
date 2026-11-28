import { layout, eyebrow, icon, button, ctaBand, breadcrumbs } from "../lib/layout";
import { articles, getArticle } from "../data/insights";
import { site } from "../data/site";

function esc(v: string): string {
  return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function insightDetailPage(slug: string): string {
  const a = getArticle(slug);
  if (!a) throw new Error(`Unknown article: ${slug}`);
  const more = articles.filter((x) => x.slug !== a.slug).slice(0, 3);

  const body = `<div class="reading-progress" aria-hidden="true"></div>
  <header class="article-head">
    <div class="container">
      <div class="article-head__inner">
        <div style="margin-bottom:18px">${breadcrumbs([
          { label: "Home", href: "/" },
          { label: "Insights", href: "/insights/" },
          { label: a.category },
        ])}</div>
        <span class="badge">${esc(a.category)}</span>
        <h1>${esc(a.title)}</h1>
        <p class="page-hero__lede">${esc(a.excerpt)}</p>
        <div class="article-head__meta">
          <span>${icon("users")}${esc(a.author)}</span>
          <span>${icon("clock")}${esc(a.readTime)}</span>
          <span>${icon("document")}${esc(a.dateLabel)}</span>
        </div>
      </div>
    </div>
  </header>

  <section class="section">
    <div class="container">
      <div class="article-layout" style="display:grid;grid-template-columns:minmax(0,1fr) 280px;gap:60px;align-items:start">
        <div>
          <figure style="margin:0 0 36px">
            <img src="${a.image}" alt="${esc(a.imageAlt)}" width="1184" height="880" style="width:100%;border-radius:16px;aspect-ratio:16/9;object-fit:cover" fetchpriority="high">
          </figure>

          <div class="article-body prose">
            ${a.sections
              .map(
                (s) => `<section id="${s.id}">
              <h2>${esc(s.heading)}</h2>
              ${s.body.map((p) => `<p>${esc(p)}</p>`).join("")}
              ${
                s.list
                  ? `<ul>${s.list.map((li) => `<li>${esc(li)}</li>`).join("")}</ul>`
                  : ""
              }
            </section>`
              )
              .join("")}
          </div>

          <div style="margin-top:40px;padding:26px;background:var(--paper);border:1px solid var(--line);border-radius:14px">
            <span class="card__kicker">Key points</span>
            <h3 style="font-size:1.1rem">Summary</h3>
            <ul class="split__list" style="margin-top:14px">
              ${a.takeaways.map((t) => `<li>${icon("check-circle")}<span>${esc(t)}</span></li>`).join("")}
            </ul>
          </div>

          <div style="margin-top:30px;display:flex;gap:14px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding-top:24px;border-top:1px solid var(--line)">
            <div style="display:flex;gap:14px;align-items:center">
              <span style="width:44px;height:44px;border-radius:50%;background:var(--navy-900);color:#fff;display:grid;place-items:center;font-family:var(--font-display);font-size:.9rem">PS</span>
              <div>
                <b style="display:block;font-size:.9rem;color:var(--ink)">${esc(a.author)}</b>
                <span style="font-size:.78rem;color:var(--muted)">Prescrivio Solution’s Ltd.</span>
              </div>
            </div>
            <div style="display:flex;gap:8px">
              <a class="btn btn--ghost btn--sm" href="mailto:${site.email}?subject=${encodeURIComponent("Question about: " + a.title)}">${icon("mail")} Ask a question</a>
              <a class="btn btn--primary btn--sm" href="/contact/">Discuss a project ${icon("arrow-right")}</a>
            </div>
          </div>
        </div>

        <aside class="toc-wrap">
          <div class="toc">
            <h4>On this page</h4>
            <ol>
              ${a.sections.map((s) => `<li><a href="#${s.id}">${esc(s.heading)}</a></li>`).join("")}
            </ol>
            <div class="side-card" style="margin-top:24px">
              <h3 style="font-size:.95rem">Related service</h3>
              <p style="font-size:.82rem">This article relates to our ${esc(a.category.toLowerCase())} capability.</p>
              <a class="link-arrow" href="/services/">View services ${icon("arrow-right")}</a>
            </div>
            <div class="article-share">
              <a href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(site.url + "/insights/" + a.slug + "/")}" target="_blank" rel="noopener noreferrer" aria-label="Share on LinkedIn">${icon("linkedin")}</a>
              <a href="mailto:?subject=${encodeURIComponent(a.title)}&body=${encodeURIComponent(site.url + "/insights/" + a.slug + "/")}" aria-label="Share by email">${icon("mail")}</a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </section>

  <section class="section section--paper">
    <div class="container">
      <div class="section-head section-head--row">
        <div class="section-head__text">
          ${eyebrow("Continue reading")}
          <h2>Related technical notes</h2>
        </div>
        <a class="link-arrow" href="/insights/">All articles ${icon("arrow-right")}</a>
      </div>
      <div class="grid grid--3 grid--wide">
        ${more
          .map(
            (m) => `<article class="card">
          <div class="card__media"><img src="${m.image}" alt="${esc(m.imageAlt)}" loading="lazy" width="1184" height="880"></div>
          <div class="card__body">
            <span class="card__kicker">${esc(m.category)}</span>
            <h3 class="card__title"><a href="/insights/${m.slug}/">${esc(m.title)}</a></h3>
            <p class="card__text">${esc(m.excerpt)}</p>
            <div class="card__foot"><a class="link-arrow" href="/insights/${m.slug}/">Read ${icon("arrow-right")}</a><span class="muted" style="font-size:.76rem">${esc(m.readTime)}</span></div>
          </div>
        </article>`
          )
          .join("")}
      </div>
    </div>
  </section>

  ${ctaBand({
    title: "Have a question this article does not answer?",
    text: "Our scientists are happy to discuss how these principles apply to your product, matrix and target market — under confidentiality if needed.",
    primaryLabel: "Talk to our scientific team",
  })}`;

  return layout({
    active: "insights",
    meta: {
      title: `${a.metaTitle}`,
      description: a.metaDescription,
      path: `/insights/${a.slug}/`,
      image: a.image,
      type: "article",
      keywords: [a.category.toLowerCase(), "scientific article", "prescrivio insights"],
      schema: [
        {
          "@type": "Article",
          headline: a.title,
          description: a.metaDescription,
          image: `${site.url}${a.image}`,
          datePublished: a.dateISO,
          dateModified: a.dateISO,
          author: { "@type": "Organization", name: a.author },
          publisher: { "@id": `${site.url}/#organization` },
          mainEntityOfPage: `${site.url}/insights/${a.slug}/`,
          articleSection: a.category,
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: site.url },
            { "@type": "ListItem", position: 2, name: "Insights", item: `${site.url}/insights/` },
            { "@type": "ListItem", position: 3, name: a.title, item: `${site.url}/insights/${a.slug}/` },
          ],
        },
      ],
    },
    body,
  });
}
