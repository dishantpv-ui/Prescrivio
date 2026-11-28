import { layout, pageHero, eyebrow, icon, accordion, esc } from "../lib/layout";
import { bookingForm } from "../lib/components";
import { site } from "../data/site";

const faqs = [
  {
    q: "How do I know the meeting is confirmed?",
    a: "Booking creates a tentative calendar entry and sends your request to our team. We reply by email to confirm the slot, usually within one business day. The confirmation email is the definitive confirmation.",
  },
  {
    q: "Which time zone are the slots in?",
    a: "All appointment times are India Standard Time (IST, UTC+5:30), because our office in Mohali is open 24 hours Monday to Saturday. The calendar file you download carries the correct UTC time, so it appears correctly in your own calendar.",
  },
  {
    q: "Can we meet outside Monday to Saturday?",
    a: "The office operates 24 hours from Monday to Saturday and is closed on Sunday. If your programme requires a Sunday discussion, mention it in the meeting notes and we will do our best to accommodate.",
  },
  {
    q: "Where is the in-person meeting held?",
    a: `Our office is at ${site.address.line1}, ${site.address.line2}. If you select an in-person meeting, we will share arrival details and a contact number in the confirmation email.`,
  },
  {
    q: "Can we sign a confidentiality agreement first?",
    a: "Yes. Say so in the meeting notes and we will send a confidentiality agreement before the call, so you can speak freely about the programme.",
  },
];

const body = `${pageHero({
  eyebrow: "Book a meeting",
  title: "Find a time that",
  accent: "works for your programme.",
  intro:
    "Our office is open 24 hours, Monday to Saturday. Choose a slot in India Standard Time, add it to your calendar instantly, and our scientific team will confirm by email.",
  crumbs: [{ label: "Home", href: "/" }, { label: "Book a meeting" }],
  image: "/images/hero-laboratory.jpg",
  primary: { href: "/contact/", label: "Send a detailed brief" },
  stats: [
    { value: "24 hrs", label: "Monday to Saturday" },
    { value: "30–60", label: "Minute meetings" },
    { value: "IST", label: "India Standard Time" },
  ],
})}

<section class="section" id="booking">
  <div class="container">
    <div class="booking-grid">
      <div>
        ${eyebrow("Request a slot")}
        <h2>Book a meeting with our scientific team</h2>
        <p style="color:var(--muted);max-width:58ch">Tell us who you are and when you would like to speak. You will receive a calendar invitation immediately, and the team will confirm the slot by email.</p>
        <div style="margin-top:26px">
          ${
            site.bookingUrl
              ? `<div class="embed-frame">
                  <iframe src="${esc(site.bookingUrl)}" title="Book a meeting with Prescrivio Solutions" loading="lazy"></iframe>
                </div>`
              : bookingForm()
          }
        </div>
      </div>

      <aside>
        <div class="side-card">
          <h3>${icon("clock")} Availability</h3>
          <div class="hours-list">
            ${site.officeHours.days
              .map((d) => `<div><span>${esc(d.day)}</span><b>${esc(d.hours)}</b></div>`)
              .join("")}
          </div>
          <p style="margin-top:14px;font-size:.8rem">${esc(site.officeHours.note)}</p>
        </div>

        <div class="side-card">
          <h3>What happens next</h3>
          <ol class="booking-steps">
            <li><b>Choose a slot</b> and submit your details.</li>
            <li><b>Add the invitation</b> to Google Calendar, Outlook or Apple Calendar.</li>
            <li><b>We confirm</b> the time by email with a meeting link or arrival details.</li>
          </ol>
        </div>

        <div class="side-card side-card--dark">
          <h3>Prefer to write first?</h3>
          <p>If your requirement needs a detailed brief or an NDA before discussion, send an enquiry instead — we will propose times in our reply.</p>
          <a class="btn btn--white btn--block" href="/contact/">Send an enquiry ${icon("arrow-right")}</a>
        </div>

        <div class="side-card">
          <h3>Direct contact</h3>
          <div class="footer__contact" style="color:var(--muted)">
            <a href="mailto:${site.email}" style="color:var(--ink);font-size:.9rem">${icon("mail")} ${esc(site.email)}</a>
            <a href="tel:${site.phoneHref}" style="color:var(--ink);font-size:.9rem">${icon("phone")} ${esc(site.phone)}</a>
            <p style="font-size:.85rem;color:var(--muted);margin:0">${esc(site.address.line1)}<br>${esc(site.address.line2)}</p>
          </div>
        </div>
      </aside>
    </div>
  </div>
</section>

<section class="section section--paper">
  <div class="container container--narrow">
    ${eyebrow("Booking questions")}
    <h2 style="margin-bottom:26px">Before you book</h2>
    ${accordion(faqs, "booking-faq")}
  </div>
</section>`;

export function bookPage(): string {
  return layout({
    active: "book",
    meta: {
      title: "Book a Meeting | Prescrivio Solution’s Ltd.",
      description:
        "Book a meeting with Prescrivio Solutions' scientific team. Open 24 hours Monday to Saturday in Mohali, Punjab. Times shown in IST with instant calendar invitation.",
      path: "/book/",
      image: "/images/hero-laboratory.jpg",
      keywords: ["book a meeting CRO", "schedule scientific consultation", "pharmaceutical research consultation"],
      schema: [
        {
          "@type": "WebPage",
          name: "Book a meeting",
          url: `${site.url}/book/`,
          potentialAction: {
            "@type": "ReserveAction",
            target: {
              "@type": "EntryPoint",
              urlTemplate: `${site.url}/book/`,
              actionPlatform: ["http://schema.org/DesktopWebPlatform", "http://schema.org/MobileWebPlatform"],
            },
            result: { "@type": "Reservation", name: "Scientific consultation" },
          },
        },
      ],
    },
    body,
  });
}
