import { icon, type IconName } from "./icons";
import { site, sectorList } from "../data/site";
import { services } from "../data/services";

export function esc(value: string): string {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function cx(...values: (string | false | null | undefined)[]): string {
  return values.filter(Boolean).join(" ");
}

/** Pages grouped under the single "Expertise" menu entry. */
export const EXPERTISE_KEYS = ["industries", "rnd", "quality", "projects", "insights"];

export const EXPERTISE_LINKS: { href: string; title: string; text: string; icon: IconName }[] = [
  {
    href: "/industries/",
    title: "Industries we serve",
    text: "Nine sectors, from pharmaceuticals and biologics to devices, food and environmental testing.",
    icon: "globe",
  },
  {
    href: "/research-development/",
    title: "Research & development",
    text: "Preclinical, pharmacological, analytical and formulation science under one programme.",
    icon: "microscope",
  },
  {
    href: "/quality-compliance/",
    title: "Quality & compliance",
    text: "Data integrity, documentation and method rigour built into how the work is run.",
    icon: "shield",
  },
  {
    href: "/projects/",
    title: "Projects & case studies",
    text: "Anonymised programmes showing the question, the design and the evidence produced.",
    icon: "layers",
  },
  {
    href: "/insights/",
    title: "Insights & knowledge centre",
    text: "Technical notes written by the scientific team, including the limits of the method.",
    icon: "document",
  },
];

export interface NavItem {
  key: string;
  label: string;
  href: string;
  menu?: "services" | "expertise";
}

export const NAV: NavItem[] = [
  { key: "home", label: "Home", href: "/" },
  { key: "about", label: "About Us", href: "/about/" },
  { key: "services", label: "Our Services", href: "/services/", menu: "services" },
  { key: "expertise", label: "Expertise", href: "/expertise/", menu: "expertise" },
  { key: "contact", label: "Contact", href: "/contact/" },
];

export const LOGO_MARK = `<svg class="brand__mark" viewBox="0 0 64 64" fill="none" aria-hidden="true" focusable="false">
  <path d="M32 6.5 55 19.5v25L32 57.5 9 44.5v-25z" stroke="#1a63c7" stroke-width="2.4"/>
  <path d="M24 43V21h9c5 0 8.2 3 8.2 7.6 0 4.7-3.2 7.7-8.2 7.7h-4" stroke="#091a2b" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="44.8" cy="19.8" r="3.3" fill="#0e9e9a"/>
</svg>`;

function brand(light = false): string {
  return `<a class="brand" href="/" aria-label="${esc(site.legalName)} — home">
    ${LOGO_MARK}
    <span class="brand__text">
      <span class="brand__name"${light ? ' style="color:#fff"' : ""}>PRESCRIVIO</span>
      <span class="brand__tag">Solution’s Ltd.</span>
    </span>
  </a>`;
}

function megaMenu(): string {
  const cards = services
    .map(
      (s) => `<a class="mega__card" href="/services/${s.slug}/">
        <span class="mega__icon">${icon(s.icon)}</span>
        <span><strong>${esc(s.navShort)}</strong><span>${esc(s.tagline)}</span></span>
      </a>`
    )
    .join("");
  return `<div class="mega" role="group" aria-label="Scientific services">
    <div class="mega__head">
      <p>Integrated scientific services</p>
      <a class="link-arrow" href="/services/">All services ${icon("arrow-right")}</a>
    </div>
    <div class="mega__grid">${cards}</div>
    <div class="mega__foot">
      <span>Not sure which route fits your programme?</span>
      <a class="link-arrow" href="/contact/">Talk to our scientific team ${icon("arrow-right")}</a>
    </div>
  </div>`;
}

function expertiseMenu(): string {
  const cards = EXPERTISE_LINKS.map(
    (l) => `<a class="mega__card" href="${l.href}">
        <span class="mega__icon">${icon(l.icon)}</span>
        <span><strong>${esc(l.title)}</strong><span>${esc(l.text)}</span></span>
      </a>`
  ).join("");
  return `<div class="mega mega--explore" role="group" aria-label="Expertise, industries and insight">
    <div class="mega__head">
      <p>Expertise &amp; evidence</p>
      <a class="link-arrow" href="/expertise/">Overview ${icon("arrow-right")}</a>
    </div>
    <div class="mega__grid mega__grid--list">${cards}</div>
    <div class="mega__foot">
      <span>Looking for a specific capability?</span>
      <a class="link-arrow" href="/services/">Browse services ${icon("arrow-right")}</a>
    </div>
  </div>`;
}

function header(active: string): string {
  const items = NAV.map((item) => {
    const { menu } = item;
    const isActive = active === item.key || (menu === "expertise" && EXPERTISE_KEYS.includes(active));
    return `<li class="nav__item${menu ? " nav__item--menu" : ""}">
      <a class="nav__link${isActive ? " is-active" : ""}" href="${item.href}"${menu ? ' aria-haspopup="true"' : ""}>${item.label}${menu ? icon("chevron-down") : ""}</a>
      ${menu === "services" ? megaMenu() : menu === "expertise" ? expertiseMenu() : ""}
    </li>`;
  }).join("");

  const drawerSub = services
    .map((s) => `<li><a href="/services/${s.slug}/">${esc(s.navShort)}</a></li>`)
    .join("");

  const drawerExpertise = EXPERTISE_LINKS.map(
    (l) => `<li><a href="${l.href}">${esc(l.title)}</a></li>`
  ).join("");

  const drawerNav = NAV.map(
    (item) => `<div class="drawer__group">
      <a class="drawer__link" href="${item.href}">${item.label} ${icon("chevron-right")}</a>
      ${item.menu === "services" ? `<ul class="drawer__sub">${drawerSub}</ul>` : ""}
      ${item.menu === "expertise" ? `<ul class="drawer__sub">${drawerExpertise}</ul>` : ""}
    </div>`
  ).join("");

  return `<a class="skip-link" href="#main">Skip to content</a>
  <div class="scroll-progress" aria-hidden="true"></div>
  <header class="site-header">
    <div class="container header__inner">
      ${brand()}
      <nav class="nav" aria-label="Primary navigation">
        <ul class="nav__list">${items}</ul>
      </nav>
      <div class="header__actions">
        <a class="header__phone" href="tel:${site.phoneHref}">${icon("phone")}${esc(site.phone)}</a>
        <a class="btn btn--primary btn--sm" href="/book/">Request a Consultation ${icon("arrow-right")}</a>
        <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="mobile-drawer" aria-label="Open menu">
          <span></span><span></span><span></span>
        </button>
      </div>
    </div>
  </header>
  <div class="drawer" id="mobile-drawer" aria-hidden="true">
    ${drawerNav}
    <div class="drawer__cta">
      <a class="btn btn--primary btn--block" href="/contact/">Request a Consultation ${icon("arrow-right")}</a>
      <a class="btn btn--ghost btn--block" href="mailto:${site.email}">${icon("mail")} ${esc(site.email)}</a>
    </div>
    <div class="drawer__meta">
      <span>${esc(site.phone)}</span>
      <span>${esc(site.address.line2)} · Open 24 hours, Mon–Sat</span>
    </div>
  </div>`;
}

function footer(): string {
  const serviceLinks = services
    .slice(0, 6)
    .map((s) => `<li><a href="/services/${s.slug}/">${esc(s.navShort)}</a></li>`)
    .join("");

  return `<footer class="site-footer">
    <div class="container">
      <div class="footer__top">
        <div class="footer__brand">
          ${brand(true)}
          <p class="footer__about">A multidisciplinary scientific research and pharmaceutical services organisation supporting clients across preclinical research, analytical testing, biotechnology and product development.</p>
          <p class="footer__statement">Prescrivio Solution’s Ltd. — Supporting scientific research, pharmaceutical development and biotechnology innovation through multidisciplinary expertise.</p>
        </div>
        <div class="footer__col">
          <h4>Company</h4>
          <ul>
            <li><a href="/about/">About Us</a></li>
            <li><a href="/expertise/">Expertise overview</a></li>
            <li><a href="/research-development/">Research &amp; Development</a></li>
            <li><a href="/quality-compliance/">Quality &amp; Compliance</a></li>
            <li><a href="/projects/">Projects</a></li>
            <li><a href="/insights/">Knowledge Centre</a></li>
            <li><a href="/book/">Book a meeting</a></li>
          </ul>
        </div>
        <div class="footer__col">
          <h4>Services</h4>
          <ul>
            ${serviceLinks}
            <li><a href="/services/">View all services →</a></li>
          </ul>
        </div>
        <div class="footer__col">
          <h4>Industries</h4>
          <ul>
            ${sectorList
              .slice(0, 5)
              .map((s) => `<li><a href="/industries/">${esc(s)}</a></li>`)
              .join("")}
            <li><a href="/industries/">All industries →</a></li>
          </ul>
        </div>
        <div class="footer__col footer__col--contact">
          <h4>Contact</h4>
          <div class="footer__contact">
            <a href="mailto:${site.email}">${esc(site.email)}</a>
            <a href="tel:${site.phoneHref}">${esc(site.phone)}<small>Open 24 hours, Monday to Saturday</small></a>
            <p>${esc(site.address.line1)}<small>${esc(site.address.line2)}</small></p>
            <a href="/contact/">Request a consultation →</a>
          </div>
          <div class="socials">
            <a href="${site.linkedin}" target="_blank" rel="noopener noreferrer" aria-label="Prescrivio Solution’s on LinkedIn">${icon("linkedin")}</a>
            <a href="mailto:${site.email}" aria-label="Email Prescrivio Solution’s">${icon("mail")}</a>
            <a href="tel:${site.phoneHref}" aria-label="Telephone Prescrivio Solution’s">${icon("phone")}</a>
          </div>
        </div>
      </div>
      <div class="footer__bottom">
        <span>© <span data-year>2026</span> ${esc(site.legalName)}. All rights reserved.</span>
        <div class="footer__legal">
          <a href="/privacy/">Privacy Policy</a>
          <a href="/terms/">Terms &amp; Conditions</a>
          <a href="/sitemap.xml">Sitemap</a>
        </div>
      </div>
    </div>
  </footer>`;
}

function floating(): string {
  const wa = `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(site.whatsappMessage)}`;
  return `<div class="float-actions">
    <a class="wa-btn" href="${wa}" target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp">${icon("whatsapp")}<span>WhatsApp</span></a>
    <button class="to-top" type="button" aria-label="Back to top">${icon("arrow-up")}</button>
  </div>
  <div class="cookie" role="region" aria-label="Cookie notice">
    <strong>Cookies &amp; privacy</strong>
    <p>We use essential cookies to make this site work and, with your consent, analytics cookies to understand how it is used. Read our <a href="/privacy/">Privacy Policy</a>.</p>
    <div class="cookie__actions">
      <button class="btn btn--primary btn--sm" type="button" data-cookie="all">Accept all</button>
      <button class="btn btn--ghost btn--sm" type="button" data-cookie="essential">Essential only</button>
    </div>
  </div>`;
}

export interface PageMeta {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: string;
  schema?: object[];
  noindex?: boolean;
  keywords?: string[];
}

function structuredData(meta: PageMeta): string {
  const organisation = {
    "@type": "Organization",
    "@id": `${site.url}/#organization`,
    name: site.legalName,
    url: site.url,
    logo: `${site.url}/images/hero-laboratory.jpg`,
    description: site.description,
    email: site.email,
    telephone: site.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address.street,
      addressLocality: site.address.city,
      addressRegion: site.address.region,
      addressCountry: "IN",
    },
    areaServed: ["IN", "GB", "US", "EU", "SG"],
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        opens: "00:00",
        closes: "23:59",
      },
    ],
    sameAs: [site.linkedin],
    knowsAbout: services.map((s) => s.title),
  };
  const website = {
    "@type": "WebSite",
    "@id": `${site.url}/#website`,
    url: site.url,
    name: site.legalName,
    description: site.description,
    publisher: { "@id": `${site.url}/#organization` },
    inLanguage: "en",
  };
  const graph = [organisation, website, ...(meta.schema || [])];
  return `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph })}</script>`;
}

export function head(meta: PageMeta): string {
  const canonical = `${site.url}${meta.path}`;
  const image = `${site.url}${meta.image || "/images/hero-laboratory.jpg"}`;
  const ga = site.analyticsId
    ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${site.analyticsId}"></script>
  <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${site.analyticsId}',{anonymize_ip:true});</script>`
    : "";
  const searchConsole = site.searchConsoleId
    ? `<meta name="google-site-verification" content="${site.searchConsoleId}">`
    : "";

  return `<meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(meta.title)}</title>
  <meta name="description" content="${esc(meta.description)}">
  ${meta.keywords && meta.keywords.length ? `<meta name="keywords" content="${esc(meta.keywords.join(", "))}">` : ""}
  <link rel="canonical" href="${canonical}">
  <meta name="robots" content="${meta.noindex ? "noindex, follow" : "index, follow, max-image-preview:large"}">
  <meta name="theme-color" content="#091a2b">
  <meta property="og:type" content="${meta.type || "website"}">
  <meta property="og:site_name" content="${esc(site.legalName)}">
  <meta property="og:title" content="${esc(meta.title)}">
  <meta property="og:description" content="${esc(meta.description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:alt" content="${esc(site.legalName)} — scientific research and pharmaceutical services">
  <meta property="og:locale" content="en_GB">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(meta.title)}">
  <meta name="twitter:description" content="${esc(meta.description)}">
  <meta name="twitter:image" content="${image}">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/favicon.svg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/css/styles.css">
  ${searchConsole}
  ${structuredData(meta)}
  ${ga}`;
}

export function layout(opts: {
  active: string;
  meta: PageMeta;
  body: string;
  bodyClass?: string;
}): string {
  const { active, meta, body } = opts;
  return `<!doctype html>
<html lang="en-GB">
<head>
  ${head(meta)}
</head>
<body${opts.bodyClass ? ` class="${opts.bodyClass}"` : ""}>
  ${header(active)}
  <main id="main">
    ${body}
  </main>
  ${footer()}
  ${floating()}
  <script>
    window.PRESCRIVIO = ${JSON.stringify({
      formEndpoint: site.formEndpoint,
      enquiryEmail: site.email,
      bookingEmail: site.email,
      bookingLocation: `${site.address.line1}, ${site.address.line2}`,
      bookingTimezone: site.officeHours.note,
    })};
  </script>
  <script src="/js/main.js" defer></script>
</body>
</html>`;
}

/* ----------------------------------------------------------- Components */

export function button(
  href: string,
  label: string,
  variant: "primary" | "ghost" | "light" | "white" | "navy" = "primary",
  arrowIcon: IconName | null = "arrow-right",
  extra = ""
): string {
  return `<a class="btn btn--${variant}${extra ? " " + extra : ""}" href="${href}">${esc(label)}${arrowIcon ? icon(arrowIcon) : ""}</a>`;
}

export function eyebrow(text: string, light = false): string {
  return `<span class="eyebrow${light ? " eyebrow--light" : ""}">${esc(text)}</span>`;
}

export function ctaBand(opts?: {
  title?: string;
  text?: string;
  primaryLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}): string {
  const title = opts?.title || "Have a research or development project in mind?";
  const text =
    opts?.text ||
    "Whether you are developing a new pharmaceutical formulation, conducting preclinical investigations, evaluating product safety or seeking specialised analytical testing, our team is ready to discuss your requirements.";
  return `<section class="cta-band">
    <img class="cta-band__bg" src="/images/hero-laboratory.jpg" alt="" loading="lazy" aria-hidden="true">
    <div class="container cta-band__inner">
      <div>
        ${eyebrow("Start a conversation", true)}
        <h2>${esc(title)}</h2>
        <p>${esc(text)}</p>
      </div>
      <div class="cta-band__actions">
        ${button("/contact/", opts?.primaryLabel || "Let's discuss your project", "white", "arrow-right")}
        ${button(opts?.secondaryHref || "/services/", opts?.secondaryLabel || "Explore our services", "light", null)}
        <p class="cta-band__note">Typical response within one business day · Confidential discussion</p>
      </div>
    </div>
  </section>`;
}

export function pageHero(opts: {
  eyebrow: string;
  title: string;
  accent?: string;
  intro: string;
  crumbs: { label: string; href?: string }[];
  image: string;
  imageAlt?: string;
  primary?: { href: string; label: string };
  stats?: { value: string; label: string }[];
}): string {
  const crumbs = opts.crumbs
    .map((c, i) =>
      c.href
        ? `<li><a href="${c.href}">${esc(c.label)}</a>${i < opts.crumbs.length - 1 ? icon("chevron-right") : ""}</li>`
        : `<li><span aria-current="page">${esc(c.label)}</span></li>`
    )
    .join("");

  return `<section class="page-hero">
    <img class="page-hero__bg" src="${opts.image}" alt="" aria-hidden="true" fetchpriority="high">
    <div class="container page-hero__inner">
      <div>
        <ol class="crumbs">${crumbs}</ol>
        ${eyebrow(opts.eyebrow)}
        <h1>${esc(opts.title)}${opts.accent ? `<br><span style="color:#7fe6da">${esc(opts.accent)}</span>` : ""}</h1>
        <p class="page-hero__lede">${esc(opts.intro)}</p>
        ${
          opts.stats
            ? `<div class="page-hero__stats">${opts.stats
                .map((s) => `<div class="page-hero__stat"><b>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`)
                .join("")}</div>`
            : ""
        }
      </div>
      <div class="page-hero__aside">
        ${button(opts.primary?.href || "/contact/", opts.primary?.label || "Discuss your project", "white")}
        ${button("/services/", "View all capabilities", "light", null)}
      </div>
    </div>
  </section>`;
}

export function breadcrumbs(items: { label: string; href?: string }[]): string {
  return `<nav aria-label="Breadcrumb"><ol class="crumbs" style="margin-bottom:0">${items
    .map((c, i) =>
      c.href
        ? `<li><a href="${c.href}">${esc(c.label)}</a>${i < items.length - 1 ? icon("chevron-right") : ""}</li>`
        : `<li><span aria-current="page" style="color:var(--muted)">${esc(c.label)}</span></li>`
    )
    .join("")}</ol></nav>`;
}

export function sectionHead(opts: {
  eyebrow?: string;
  title: string;
  text?: string;
  align?: "left" | "center";
  light?: boolean;
  wide?: boolean;
}): string {
  return `<div class="section-head${opts.wide ? " section-head--wide" : ""}"${opts.align === "center" ? ' style="margin-inline:auto;text-align:center"' : ""}>
    ${opts.eyebrow ? eyebrow(opts.eyebrow, opts.light) : ""}
    <h2>${esc(opts.title)}</h2>
    ${opts.text ? `<p>${esc(opts.text)}</p>` : ""}
  </div>`;
}

export function accordion(items: { q: string; a: string }[], groupId: string): string {
  return `<div class="accordion" data-accordion-group id="${groupId}">
    ${items
      .map(
        (item, i) => `<div class="acc-item">
        <h3 style="margin:0">
          <button class="acc-btn" type="button" aria-expanded="false" aria-controls="${groupId}-panel-${i}" id="${groupId}-btn-${i}">
            <span>${esc(item.q)}</span>
            <span class="acc-btn__icon">${icon("plus")}</span>
          </button>
        </h3>
        <div class="acc-panel" id="${groupId}-panel-${i}" role="region" aria-labelledby="${groupId}-btn-${i}">
          <div class="acc-panel__inner"><p>${esc(item.a)}</p></div>
        </div>
      </div>`
      )
      .join("")}
  </div>`;
}

export function faqSchema(items: { q: string; a: string }[]): object {
  return {
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

export { icon };
export type { IconName } from "./icons";

export function serviceSchema(s: { title: string; summary: string; slug: string }): object {
  return {
    "@type": "Service",
    name: s.title,
    description: s.summary,
    url: `${site.url}/services/${s.slug}/`,
    provider: { "@id": `${site.url}/#organization` },
    areaServed: ["GB", "US", "EU", "SG", "IN"],
  };
}
