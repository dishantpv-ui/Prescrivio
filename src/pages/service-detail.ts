import { layout, pageHero, ctaBand, eyebrow, accordion, button, icon, faqSchema, serviceSchema, esc } from "../lib/layout";
import type { Service } from "../data/service-types";
import { services, serviceBySlug } from "../data/services";
import { site } from "../data/site";

function sidebar(current: Service): string {
  const related = current.related.map(serviceBySlug);
  return `<aside class="sidebar">
    <div class="side-card side-card--dark">
      <h3>Discuss your ${esc(current.navShort.toLowerCase())} requirement</h3>
      <p>Send a short outline of the product, the stage and the question you need answered. A member of the scientific team will respond.</p>
      <a class="btn btn--white btn--block" href="/contact/">Request a quote ${icon("arrow-right")}</a>
      <a class="link-arrow link-arrow--light" style="margin-top:14px" href="mailto:${site.email}">${icon("mail")} ${esc(site.email)}</a>
    </div>
    <div class="side-card">
      <h3>All capabilities</h3>
      <ul class="side-links">
        ${servicesList(current.slug)}
      </ul>
    </div>
    <div class="side-card">
      <h3>Related capabilities</h3>
      <ul class="side-links">
        ${related
          .map(
            (s) => `<li><a href="/services/${s.slug}/">${esc(s.navShort)} ${icon("arrow-right")}</a></li>`
          )
          .join("")}
      </ul>
    </div>
    <div class="side-card">
      <h3>Talk to a scientist</h3>
      <p>Prefer a conversation first? Our team can talk through feasibility, method options and timelines without obligation.</p>
      <a class="link-arrow" href="/contact/">Arrange a call ${icon("arrow-right")}</a>
    </div>
  </aside>`;
}

function servicesList(activeSlug: string): string {
  return services
    .map(
      (s) =>
        `<li><a href="/services/${s.slug}/"${s.slug === activeSlug ? ' class="is-active"' : ""}>${esc(s.navShort)} ${icon("chevron-right")}</a></li>`
    )
    .join("");
}

const subnav = (s: Service) => `<div class="subnav-wrap">
  <div class="container">
    <nav class="subnav" aria-label="On this page">
      <a href="#overview" class="is-active">Overview</a>
      <a href="#background">Scientific background</a>
      <a href="#scope">Scope of services</a>
      <a href="#applications">Applications</a>
      <a href="#capabilities">Capabilities</a>
      <a href="#faq">FAQs</a>
      <div class="subnav__cta">
        <a class="btn btn--primary btn--sm" href="/contact/">Request a quote ${icon("arrow-right")}</a>
      </div>
    </nav>
  </div>
</div>`;

export function serviceDetailPage(slug: string): string {
  const s = serviceBySlug(slug);

  const body = `${pageHero({
    eyebrow: s.hero.eyebrow,
    title: s.hero.headline,
    accent: s.hero.accent,
    intro: s.hero.intro,
    crumbs: [{ label: "Home", href: "/" }, { label: "Our Services", href: "/services/" }, { label: s.navShort }],
    image: s.image,
    primary: { href: "/contact/", label: "Request a quote" },
    stats: s.hero.stats,
  })}

  ${subnav(s)}

  <section class="section">
    <div class="container">
      <div class="layout-sidebar">
        <div>
          <section id="overview" class="prose">
            ${eyebrow("Service overview")}
            <h2>${esc(s.title)}</h2>
            ${s.overview.map((p) => `<p>${esc(p)}</p>`).join("")}
          </section>

          <section id="background" class="prose" style="margin-top:52px">
            <h2>${esc(s.background.heading)}</h2>
            ${s.background.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("")}
          </section>

          <section id="scope" style="margin-top:52px">
            ${eyebrow("Scope of services")}
            <h2>What this service covers</h2>
            <ul class="scope-list">
              ${s.scope
                .map(
                  (item, i) => `<li>
                <span class="scope-list__num">${String(i + 1).padStart(2, "0")}</span>
                <span><b>${esc(item.name)}</b><span>${esc(item.text)}</span></span>
              </li>`
                )
                .join("")}
            </ul>
            <p class="muted" style="font-size:.82rem;margin-top:14px">Scope is defined per project. The list above indicates capability, not a fixed package.</p>
          </section>

          <section id="applications" style="margin-top:52px">
            ${eyebrow("Where it applies")}
            <h2>Applications, industries and deliverables</h2>
            <div data-tabs>
              <div class="tabs" role="tablist" aria-label="Service detail views">
                <button class="tab is-active" type="button" role="tab" aria-selected="true" aria-controls="tab-apps">Applications</button>
                <button class="tab" type="button" role="tab" aria-selected="false" aria-controls="tab-industries">Industries served</button>
                <button class="tab" type="button" role="tab" aria-selected="false" aria-controls="tab-deliverables">Project deliverables</button>
              </div>
              <div class="tab-panel is-active" id="tab-apps" role="tabpanel" style="margin-top:24px">
                <ul class="split__list">
                  ${s.applications.map((a) => `<li>${icon("check")}<span>${esc(a)}</span></li>`).join("")}
                </ul>
              </div>
              <div class="tab-panel" id="tab-industries" role="tabpanel" style="margin-top:24px">
                <div class="chips">
                  ${s.industries.map((i) => `<a class="chip" href="/industries/">${esc(i)}</a>`).join("")}
                </div>
                <p class="muted" style="font-size:.85rem;margin-top:18px">Programmes are adapted to the requirements of each sector and intended market.</p>
              </div>
              <div class="tab-panel" id="tab-deliverables" role="tabpanel" style="margin-top:24px">
                <div class="deliverables">
                  ${s.deliverables
                    .map((d) => `<div class="deliverable">${icon("document")}<span>${esc(d)}</span></div>`)
                    .join("")}
                </div>
              </div>
            </div>
          </section>

          <section id="capabilities" style="margin-top:52px">
            ${eyebrow("Relevant capabilities")}
            <h2>How the work is delivered</h2>
            <div class="grid grid--2" style="margin-top:24px">
              ${s.capabilities
                .map(
                  (c, i) => `<div class="card" style="padding:24px;--reveal-delay:${i * 60}ms" data-reveal>
                <span class="industry-card__icon">${icon(s.icon)}</span>
                <h3 style="font-size:1rem">${esc(c.title)}</h3>
                <p style="font-size:.86rem;color:var(--muted);line-height:1.6;margin:0">${esc(c.text)}</p>
              </div>`
                )
                .join("")}
            </div>
          </section>

          <section id="faq" style="margin-top:52px">
            ${eyebrow("Frequently asked questions")}
            <h2>Questions clients ask</h2>
            ${accordion(s.faqs, `faq-${s.slug}`)}
          </section>

          <div style="margin-top:44px;padding:26px;background:var(--paper);border:1px solid var(--line);border-radius:14px">
            <div style="display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap;justify-content:space-between">
              <div style="max-width:52ch">
                <h3 style="font-size:1.1rem;margin-bottom:6px">Ready to scope this work?</h3>
                <p style="font-size:.88rem;color:var(--muted);margin:0">Include the product type, the stage of development and any prior data. That is enough for a first scientific view.</p>
              </div>
              <div style="display:flex;gap:10px;flex-wrap:wrap">
                ${button("/contact/", "Request a quote", "primary")}
                ${button("/projects/", "See case studies", "ghost", null)}
              </div>
            </div>
          </div>
        </div>
        ${sidebar(s)}
      </div>
    </div>
  </section>

  ${ctaBand({
    title: "Have a requirement in this area?",
    text: "Our scientific team can advise on study design, feasibility and the data you will need — before you commit to a programme.",
    primaryLabel: "Talk to our scientific team",
  })}`;

  return layout({
    active: "services",
    meta: {
      title: s.metaTitle,
      description: s.metaDescription,
      path: `/services/${s.slug}/`,
      image: s.image,
      keywords: s.keywords,
      type: "article",
      schema: [
        serviceSchema(s),
        faqSchema(s.faqs),
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: site.url },
            { "@type": "ListItem", position: 2, name: "Our Services", item: `${site.url}/services/` },
            { "@type": "ListItem", position: 3, name: s.title, item: `${site.url}/services/${s.slug}/` },
          ],
        },
      ],
    },
    body,
  });
}
