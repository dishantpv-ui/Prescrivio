import { layout, pageHero, eyebrow, icon } from "../lib/layout";
import { site } from "../data/site";

function esc(v: string): string {
  return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function privacyPage(): string {
  const updated = "25 November 2026";
  const body = `${pageHero({
    eyebrow: "Legal",
    title: "Privacy Policy",
    intro: "How Prescrivio Solution’s Ltd. collects, uses and protects personal information submitted through this website.",
    crumbs: [{ label: "Home", href: "/" }, { label: "Privacy Policy" }],
    image: "/images/analytical-chemistry.jpg",
  })}

  <section class="section">
    <div class="container container--narrow">
      <p class="muted" style="font-size:.84rem">Last updated: ${updated}</p>

      <div class="prose">
        <h2>Who we are</h2>
        <p>${esc(site.legalName)} is the data controller for personal information submitted through this website. Our registered office details are published on our <a href="/contact/">Contact page</a>. Questions about this policy can be sent to <a href="mailto:${site.email}">${esc(site.email)}</a>.</p>

        <h2>Information we collect</h2>
        <p>We collect information you provide directly through our enquiry form, including your name, company, email address, telephone number, country, industry, project description and any document you choose to attach.</p>
        <p>We also collect limited technical information automatically — such as pages visited and approximate region — if you consent to analytics cookies. We do not use this information to identify individuals.</p>

        <h2>How we use your information</h2>
        <ul>
          <li>To respond to your enquiry and provide the information or services you request.</li>
          <li>To assess a potential scientific or commercial engagement.</li>
          <li>To meet legal, accounting and record-keeping obligations.</li>
          <li>To improve our website where you have consented to analytics.</li>
        </ul>

        <h2>Lawful basis</h2>
        <p>We rely on legitimate interests to respond to business enquiries, consent for analytics cookies, and, where relevant, the steps necessary to enter into or perform a contract.</p>

        <h2>Confidential technical information</h2>
        <p>Project descriptions may contain commercially sensitive information. We treat enquiry content as confidential, restrict access to those who need it to respond, and can put a confidentiality agreement in place before a detailed technical discussion on request.</p>

        <h2>Sharing and retention</h2>
        <p>We do not sell personal information. We share it only with service providers that support our operations (for example, email and hosting providers), under appropriate safeguards, or where required by law. Enquiry records are retained for as long as necessary to manage the relationship and meet legal obligations.</p>

        <h2>International transfers</h2>
        <p>We work with international clients, so information may be processed outside your country. Where this happens, we take steps to ensure an appropriate level of protection consistent with applicable data protection law.</p>

        <h2>Your rights</h2>
        <p>Depending on your location, you may have the right to access, correct, delete or restrict the processing of your personal information, to object to processing, or to request portability. To exercise a right, contact <a href="mailto:${site.email}">${esc(site.email)}</a>. You also have the right to complain to a supervisory authority.</p>

        <h2>Cookies</h2>
        <p>This site uses essential cookies required for it to function. Analytics cookies are used only if you accept them via the cookie notice. You can change your choice at any time by clearing your browser storage for this site. We do not use advertising cookies.</p>

        <h2>Security</h2>
        <p>We apply appropriate technical and organisational measures to protect personal information, including access controls and secure transmission. No method of transmission over the internet is completely secure, but we take the protection of enquiry and application data seriously.</p>

        <h2>Changes to this policy</h2>
        <p>We may update this policy to reflect changes in our practices or legal requirements. The date at the top of the page indicates the current version.</p>
      </div>

      <div style="margin-top:32px;padding:20px 22px;border:1px dashed var(--line-strong);border-radius:10px;background:var(--paper);display:flex;gap:12px;align-items:flex-start">
        <span style="color:var(--teal-600);flex:none">${icon("alert")}</span>
        <p style="font-size:.82rem;color:var(--muted);margin:0">This policy is a working draft prepared for the website build. It should be reviewed and approved by the company's legal adviser, and completed with verified company registration details, before publication.</p>
      </div>
    </div>
  </section>`;

  return layout({
    active: "",
    meta: {
      title: "Privacy Policy | Prescrivio Solution’s Ltd.",
      description: "How Prescrivio Solution’s Ltd. collects, uses, shares and protects personal information submitted through this website.",
      path: "/privacy/",
      noindex: true,
    },
    body,
  });
}

export function termsPage(): string {
  const body = `${pageHero({
    eyebrow: "Legal",
    title: "Terms & Conditions",
    intro: "The terms that apply to your use of this website and to the information published on it.",
    crumbs: [{ label: "Home", href: "/" }, { label: "Terms & Conditions" }],
    image: "/images/microbiology.jpg",
  })}

  <section class="section">
    <div class="container container--narrow">
      <div class="prose">
        <h2>Use of this website</h2>
        <p>This website is operated by ${esc(site.legalName)}. By using it, you agree to these terms. If you do not agree, please do not use the site. We may update the site and these terms at any time.</p>

        <h2>Information on this website</h2>
        <p>Content is provided for general information about our organisation and capabilities. It does not constitute scientific, regulatory, medical or legal advice, and it should not be relied upon as a substitute for a project-specific assessment. Service descriptions indicate capability; they are not a commitment that a particular study, method or outcome is appropriate for your product.</p>
        <p>Statements about experience, team size and capabilities describe the organisation generally. Project-specific scope, methods, timelines and deliverables are agreed in writing before work begins.</p>

        <h2>No regulatory or accreditation claims</h2>
        <p>This website does not publish certification, accreditation or regulatory approval claims. Any such information is provided directly and in writing, with supporting evidence, when relevant to a specific engagement.</p>

        <h2>Enquiries and confidentiality</h2>
        <p>Submitting an enquiry does not create a contract or a client relationship. Please avoid sending confidential technical information before a confidentiality agreement is in place. We treat enquiry content confidentially, but a formal agreement provides stronger protection.</p>

        <h2>Intellectual property</h2>
        <p>The content, design, text and graphics on this site are owned by or licensed to ${esc(site.legalName)} and are protected by applicable intellectual property law. You may not reproduce, distribute or use them commercially without written permission. Short quotations with attribution are permitted.</p>

        <h2>Third-party links</h2>
        <p>Where we link to third-party websites, we do not control their content and are not responsible for it. Links do not imply endorsement.</p>

        <h2>Limitation of liability</h2>
        <p>To the extent permitted by law, we are not liable for any loss arising from reliance on the general information published on this site. Nothing in these terms limits liability that cannot lawfully be limited.</p>

        <h2>Governing law</h2>
        <p>These terms are governed by the laws of England and Wales, and the courts of England and Wales have exclusive jurisdiction over any dispute arising from use of this site.</p>

        <h2>Contact</h2>
        <p>Questions about these terms can be sent to <a href="mailto:${site.email}">${esc(site.email)}</a>.</p>
      </div>

      <div style="margin-top:32px;padding:20px 22px;border:1px dashed var(--line-strong);border-radius:10px;background:var(--paper);display:flex;gap:12px;align-items:flex-start">
        <span style="color:var(--teal-600);flex:none">${icon("alert")}</span>
        <p style="font-size:.82rem;color:var(--muted);margin:0">These terms are a working draft for the website build and should be reviewed by the company's legal adviser before publication.</p>
      </div>
    </div>
  </section>`;

  return layout({
    active: "",
    meta: {
      title: "Terms & Conditions | Prescrivio Solution’s Ltd.",
      description: "Terms governing use of the Prescrivio Solution’s Ltd. website and the information published on it.",
      path: "/terms/",
      noindex: true,
    },
    body,
  });
}

export function notFoundPage(): string {
  return layout({
    active: "",
    meta: {
      title: "Page not found | Prescrivio Solution’s Ltd.",
      description: "The page you were looking for could not be found.",
      path: "/404/",
      noindex: true,
    },
    body: `<section class="page-hero" style="min-height:62vh;display:flex;align-items:center">
      <div class="container" style="padding-block:80px">
        ${eyebrow("404 — Page not found")}
        <h1 style="max-width:18ch">This page has moved <span style="color:#7fe6da">or never existed.</span></h1>
        <p class="page-hero__lede" style="margin-bottom:28px">The science is still where you left it. Try one of these routes instead.</p>
        <div style="display:flex;gap:12px;flex-wrap:wrap">
          <a class="btn btn--primary" href="/">Back to home ${icon("arrow-right")}</a>
          <a class="btn btn--light" href="/services/">Browse services</a>
          <a class="btn btn--light" href="/contact/">Contact us</a>
        </div>
      </div>
    </section>`,
  });
}
