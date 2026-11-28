import { layout, pageHero, eyebrow, icon, accordion, button } from "../lib/layout";
import { enquiryForm, contactDetails } from "../lib/components";
import { site } from "../data/site";

const faqs = [
  {
    q: "What should I include in my first enquiry?",
    a: "The product or material, the stage of development, the question you need answered, and any prior data or constraints. A sentence on your timeline and target market helps us suggest a realistic route.",
  },
  {
    q: "Do you sign confidentiality agreements?",
    a: "Yes. If your enquiry contains proprietary detail, tell us and we will put a confidentiality agreement in place before the technical discussion.",
  },
  {
    q: "How quickly will I hear back?",
    a: "We aim to respond to enquiries within one business day. Technical questions that need a specialist may take slightly longer, but you will receive an acknowledgement and a named contact.",
  },
  {
    q: "Can we meet before committing to a project?",
    a: "Yes. An initial call or video meeting is normal practice. It lets us understand the context and lets you judge whether we are the right scientific partner.",
  },
];

const body = `${pageHero({
  eyebrow: "Contact us",
  title: "Start with the",
  accent: "scientific question.",
  intro:
    "Tell us what you are working on and what you need to establish. The more specific the requirement, the more useful our first response will be.",
  crumbs: [{ label: "Home", href: "/" }, { label: "Contact Us" }],
  image: "/images/hero-laboratory.jpg",
  primary: { href: "/book/", label: "Book a meeting" },
  stats: [
    { value: "1 day", label: "Typical response time" },
    { value: "Confidential", label: "Technical discussions" },
    { value: "Global", label: "Client support" },
  ],
})}

<section class="section" id="enquiry">
  <div class="container">
    <div class="contact-grid">
      <div>
        ${eyebrow("Project enquiry")}
        <h2>Tell us about your requirement</h2>
        <p style="color:var(--muted);max-width:56ch">Complete the three short steps below. Your details are used only to respond to this enquiry. If you would rather write directly, our email address is alongside.</p>
        <div style="margin-top:26px">
          ${enquiryForm()}
        </div>
        <p class="muted" style="font-size:.78rem;margin-top:14px">By submitting an enquiry you agree to our <a href="/privacy/">Privacy Policy</a>. We do not sell or share enquiry data.</p>
      </div>

      <aside>
        ${contactDetails()}
        <div class="map-frame" style="margin-top:22px;padding:0;aspect-ratio:16/11" aria-label="Map showing the Prescrivio Solutions office in Mohali">
          <iframe
            src="https://www.google.com/maps?q=${encodeURIComponent(site.googleMapsQuery)}&output=embed"
            title="Prescrivio Solutions office location on Google Maps"
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
            style="width:100%;height:100%;border:0;display:block;filter:grayscale(.15)"></iframe>
        </div>
        <div class="side-card" style="margin-top:22px">
          <h3>Office hours</h3>
          <div class="hours-list">
            ${site.officeHours.days.map((d) => `<div><span>${esc(d.day)}</span><b>${esc(d.hours)}</b></div>`).join("")}
          </div>
          <p style="margin-top:14px;font-size:.8rem">${esc(site.officeHours.note)}</p>
          <a class="btn btn--primary btn--block" href="/book/" style="margin-top:14px">Book a meeting ${icon("arrow-right")}</a>
        </div>
      </aside>
    </div>
  </div>
</section>

<section class="section section--paper">
  <div class="container">
    <div class="grid grid--2" style="gap:18px">
      ${[
        ["Scientific enquiry", "Study design, feasibility, methods and technical questions.", "mail"],
        ["Commercial & partnership", "Programme scoping, NDAs, supplier and partnership discussions.", "users"],
      ]
        .map(
          (c) => `<div class="card" style="padding:26px" data-reveal>
          <span class="industry-card__icon">${icon(c[2] as "mail")}</span>
          <h3 style="font-size:1rem">${esc(c[0])}</h3>
          <p style="font-size:.86rem;color:var(--muted);line-height:1.6;margin-bottom:14px">${esc(c[1])}</p>
          <a class="link-arrow" href="mailto:${site.email}">${esc(site.email)} ${icon("arrow-right")}</a>
        </div>`
        )
        .join("")}
    </div>
  </div>
</section>

<section class="section">
  <div class="container container--narrow">
    ${eyebrow("Before you write")}
    <h2 style="margin-bottom:26px">Questions we are often asked</h2>
    ${accordion(faqs, "contact-faq")}
    <div style="margin-top:32px;display:flex;gap:12px;flex-wrap:wrap">
      ${button("/services/", "Explore services", "primary")}
      ${button("/about/", "About Prescrivio", "ghost", null)}
    </div>
  </div>
</section>`;

function esc(v: string): string {
  return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function contactPage(): string {
  return layout({
    active: "contact",
    meta: {
      title: "Contact Us | Request a Consultation | Prescrivio Solutions",
      description:
        "Contact Prescrivio Solution’s Ltd. to discuss preclinical research, analytical testing, formulation development or biotechnology requirements. Confidential enquiry form and direct contact details.",
      path: "/contact/",
      keywords: ["contact CRO", "request a quote preclinical", "pharmaceutical testing enquiry"],
      schema: [
        {
          "@type": "ContactPage",
          name: "Contact Prescrivio Solutions",
          url: `${site.url}/contact/`,
        },
      ],
    },
    body,
  });
}
