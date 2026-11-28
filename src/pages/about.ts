import { layout, pageHero, ctaBand, eyebrow, sectionHead, button, icon } from "../lib/layout";
import { valuesGrid, teamGrid, statsBand, whyGrid } from "../lib/components";
import { site } from "../data/site";

const body = `${pageHero({
  eyebrow: "About Prescrivio",
  title: "A scientific organisation built around",
  accent: "complex questions.",
  intro:
    "Prescrivio Solution’s Ltd. brings together preclinical science, analytical chemistry, microbiology, formulation and quality expertise in one organisation — so clients can move a programme forward without fragmenting the science.",
  crumbs: [{ label: "Home", href: "/" }, { label: "About Us" }],
  image: "/images/team-laboratory.jpg",
  primary: { href: "/contact/", label: "Talk to our team" },
  stats: [
    { value: "50+", label: "Employees" },
    { value: "25+", label: "Years of experience" },
    { value: "8", label: "Service areas" },
  ],
})}

<section class="section">
  <div class="container">
    <div class="split">
      <div data-reveal>
        ${eyebrow("Who we are")}
        <h2>Scientific depth, practical delivery</h2>
        <p class="lede">We are a multidisciplinary scientific research and pharmaceutical services organisation offering specialised solutions across preclinical research, toxicology, pharmacology, biotechnology, pharmaceutical development, analytical chemistry, microbiology and nutraceuticals.</p>
        <p>Our team of more than 50 employees combines scientific expertise, technical capability and industry knowledge. We work with national and international clients, helping them address complex scientific and technical requirements through reliable services, professional expertise and project-focused execution.</p>
        <p>Our objective is to build long-term partnerships with pharmaceutical, biotechnology, healthcare, chemical and life science organisations by delivering dependable scientific solutions and supporting innovation.</p>
        <blockquote class="pullquote">Our commitment: to combine scientific knowledge, technical expertise and quality-focused execution to help our clients advance their research and development objectives.</blockquote>
      </div>
      <div class="split__media" data-reveal>
        <img src="/images/research-development.jpg" alt="Scientist working at a confocal microscope" loading="lazy" width="1392" height="752" style="aspect-ratio:4/3.4">
        <div class="split__badge">
          <strong>25+</strong>
          <span>Years of industry experience across research, testing and development</span>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="section section--tight" style="background:var(--navy-950)">
  <div class="container">
    ${statsBand()}
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="grid grid--2" style="gap:24px">
      <div class="card" style="padding:34px" data-reveal>
        <span class="industry-card__icon">${icon("target")}</span>
        <h2 style="font-size:1.6rem">Our mission</h2>
        <p style="color:var(--muted);line-height:1.7">To provide dependable scientific, research and development solutions that support innovation, product development and scientific advancement — with the rigour our clients' programmes depend on.</p>
      </div>
      <div class="card" style="padding:34px" data-reveal>
        <span class="industry-card__icon">${icon("globe")}</span>
        <h2 style="font-size:1.6rem">Our vision</h2>
        <p style="color:var(--muted);line-height:1.7">To become a trusted scientific and research partner for organisations across the global pharmaceutical, biotechnology, healthcare and life sciences industries.</p>
      </div>
    </div>
  </div>
</section>

<section class="section section--paper">
  <div class="container">
    <div class="section-head">
      ${eyebrow("Our values")}
      <h2>Seven commitments that shape the work</h2>
      <p>Values are only useful when they change behaviour. These are the standards we hold ourselves to in study design, data handling and client communication.</p>
    </div>
    ${valuesGrid()}
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head section-head--row">
      <div class="section-head__text">
        ${eyebrow("Our team")}
        <h2>Scientists, specialists and the people who keep the work honest</h2>
        <p>Our organisation is built around disciplines rather than departments. Individual profiles and photographs are published with each team member's consent; the structure below describes how the team is organised.</p>
      </div>
    </div>
    ${teamGrid()}
    <p class="muted" style="font-size:.82rem;margin-top:20px">Photographs and named designations for individual team members can be added once verified and approved by the company.</p>
  </div>
</section>

<section class="section section--navy">
  <div class="container">
    <div class="section-head">
      ${eyebrow("Experience", true)}
      <h2>What 25+ years in the laboratory teaches you</h2>
      <p>That the most valuable contribution is often a better question before the study starts — and an honest answer when the data are inconvenient.</p>
    </div>
    ${whyGrid()}
    <div style="margin-top:36px;display:flex;gap:12px;flex-wrap:wrap">
      ${button("/quality-compliance/", "Quality & compliance", "light")}
      ${button("/projects/", "See our project experience", "light", null)}
    </div>
  </div>
</section>

${ctaBand({
  title: "Let's discuss how we can support your programme",
  text: "Tell us where your product is in development and what decision you need to make. We will suggest a scientific route, a realistic scope and the next step.",
  primaryLabel: "Start a conversation",
})}`;

export function aboutPage(): string {
  return layout({
    active: "about",
    meta: {
      title: "About Us | Prescrivio Solution’s Ltd.",
      description:
        "A multidisciplinary scientific research and pharmaceutical services organisation with 50+ employees and 25+ years of industry experience. Our mission, vision, values and team structure.",
      path: "/about/",
      image: "/images/team-laboratory.jpg",
    },
    body,
  });
}
