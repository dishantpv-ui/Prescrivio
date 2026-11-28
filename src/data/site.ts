/**
 * Site-wide configuration.
 *
 * FIELDS TO CONFIRM WITH PRESCRIVIO BEFORE LAUNCH
 * ---------------------------------------------
 * email, phone, whatsapp, address, linkedin, googleMapsQuery,
 * analyticsId and searchConsoleId are placeholders until the company
 * supplies verified details. Everything below is read by the page builders.
 */

export const site = {
  legalName: "Prescrivio Solution’s Ltd.",
  name: "Prescrivio Solution’s",
  shortName: "Prescrivio",
  url: "https://www.prescrivio.com",
  tagline: "Scientific research, pharmaceutical development and biotechnology services",
  description:
    "Prescrivio Solution’s Ltd. provides multidisciplinary scientific research, preclinical, pharmaceutical and biotechnology services — 50+ professionals and 25+ years of industry experience supporting national and international clients.",
  email: "prescriviosolutions@gmail.com",
  phone: "+91 82642 09581",
  phoneHref: "+918264209581",
  whatsappNumber: "918264209581",
  whatsappMessage:
    "Hello Prescrivio Solution’s, I would like to discuss a scientific project.",
  linkedin: "https://www.linkedin.com/company/prescrivio-solutions",
  address: {
    line1: "F-250, Phase 8B, Sector 74",
    line2: "Mohali, Punjab, India",
    street: "F-250, Phase 8B, Sector 74",
    city: "Mohali",
    region: "Punjab",
    country: "India",
  },
  officeHours: {
    summary: "Open 24 hours, Monday to Saturday",
    days: [
      { day: "Monday – Saturday", hours: "Open 24 hours" },
      { day: "Sunday", hours: "Closed" },
    ],
    note: "All appointment times are shown in India Standard Time (IST, UTC+5:30).",
  },
  timezone: "Asia/Kolkata",
  bookingUrl: "",
  googleMapsQuery: "Prescrivio Solution’s, F-250, Phase 8B, Sector 74, Mohali, Punjab",
  analyticsId: "",
  searchConsoleId: "",
  formEndpoint: "",
  established: "25+ years of industry experience",
  employees: "50+",
};

export const stats = [
  { value: "50", suffix: "+", label: "Scientific and technical professionals" },
  { value: "25", suffix: "+", label: "Years of industry experience" },
  { value: "8", suffix: "", label: "Integrated scientific service areas" },
  { value: "10", suffix: "+", label: "Industry sectors supported" },
];

export const trustPoints = [
  "Preclinical to product development",
  "National and international clients",
  "Multidisciplinary scientific team",
];

export const whyChoose = [
  {
    title: "More than 25 years of industry experience",
    text: "Two and a half decades of practical scientific work across research, testing and development programmes.",
  },
  {
    title: "A multidisciplinary team of 50+ employees",
    text: "Scientists, analysts and technical specialists working across complementary disciplines in one organisation.",
  },
  {
    title: "Broad scientific and technical capabilities",
    text: "Preclinical, pharmacology, analytical, microbiological, formulation and manufacturing support under one roof.",
  },
  {
    title: "National and international client experience",
    text: "Project delivery for organisations across multiple markets, product classes and regulatory environments.",
  },
  {
    title: "Multiple capabilities in one organisation",
    text: "Fewer hand-offs between suppliers, with studies planned as a coherent programme rather than isolated tests.",
  },
  {
    title: "Client-focused project execution",
    text: "Clear scope, named scientific contact and structured communication from kick-off to final report.",
  },
  {
    title: "Commitment to scientific quality",
    text: "Documented methods, review of data before release and dependable, traceable results.",
  },
  {
    title: "Flexible support for different requirements",
    text: "Single studies, staged programmes and long-term research partnerships, scoped to the project.",
  },
];

export const approach = [
  {
    title: "Understand client requirements",
    text: "We start with the scientific question, the product stage and the decision the data must support.",
  },
  {
    title: "Scientific consultation & assessment",
    text: "A technical review of feasibility, constraints, prior data and the appropriate scientific route.",
  },
  {
    title: "Study planning & method selection",
    text: "Protocol, methods, acceptance criteria, timelines and responsibilities agreed before work begins.",
  },
  {
    title: "Research, testing or development",
    text: "Execution by the relevant scientific team, with progress updates at agreed milestones.",
  },
  {
    title: "Data analysis & quality review",
    text: "Data are analysed, checked and reviewed internally before any interpretation is issued.",
  },
  {
    title: "Reporting & project delivery",
    text: "A clear report with methods, results, interpretation and recommendations for the next stage.",
  },
];

export const values = [
  { title: "Scientific Excellence", text: "Rigour in design, execution and interpretation — the standard every study is held to." },
  { title: "Integrity", text: "Honest reporting of what the data show, including limitations and unexpected findings." },
  { title: "Quality", text: "Documented methods, controlled records and review before results are released." },
  { title: "Innovation", text: "Practical adoption of new methods and technologies where they improve the science." },
  { title: "Client Partnership", text: "Working as an extension of the client's team, not a transactional testing supplier." },
  { title: "Professionalism", text: "Clear communication, realistic commitments and respect for confidentiality." },
  { title: "Continuous Improvement", text: "Learning from every project to strengthen methods, systems and service." },
];

export const qualityCommitments = [
  {
    icon: "target" as const,
    title: "Scientific integrity",
    text: "Study designs are reviewed by the responsible scientific lead, and conclusions are supported by the data generated — no more, no less.",
  },
  {
    icon: "chart" as const,
    title: "Data accuracy",
    text: "Raw data are retained, calculations are traceable and results are checked before they enter a report.",
  },
  {
    icon: "flask" as const,
    title: "Reliable testing procedures",
    text: "Methods are selected for the matrix and objective, then documented so work can be reproduced and audited.",
  },
  {
    icon: "document" as const,
    title: "Documented study processes",
    text: "Protocols, amendments, records and reports form a complete study file for each project.",
  },
  {
    icon: "check-circle" as const,
    title: "Quality review",
    text: "An independent review step before release confirms completeness, consistency and correct interpretation.",
  },
  {
    icon: "lock" as const,
    title: "Client confidentiality",
    text: "Client identity, compounds and data are treated as confidential; anonymised summaries are used in marketing.",
  },
  {
    icon: "shield" as const,
    title: "Appropriate laboratory practices",
    text: "Work is carried out under defined laboratory practices, with equipment checks and safety controls appropriate to the study.",
  },
  {
    icon: "layers" as const,
    title: "Applicable requirements",
    text: "Programmes are designed with reference to the technical and regulatory requirements that apply to the intended market and product class.",
  },
];

export const team = [
  {
    photo: "/images/team-laboratory.jpg",
    photoAlt: "Scientists reviewing analytical data together in the laboratory",
    role: "Leadership & strategy",
    title: "Scientific leadership",
    text: "Company direction, scientific strategy and client partnership, with accountability for the quality of every programme we accept.",
  },
  {
    photo: "/images/preclinical-toxicology.jpg",
    photoAlt: "Scientist preparing samples in a biosafety cabinet",
    role: "Preclinical science",
    title: "Preclinical & toxicology",
    text: "Study directors and research scientists designing safety assessment programmes across in-vitro and in-vivo models.",
  },
  {
    photo: "/images/analytical-chemistry.jpg",
    photoAlt: "Analytical instrument with prepared sample vials",
    role: "Analytical operations",
    title: "Analytical chemistry",
    text: "Analytical chemists running method development, validation, stability and characterisation work on complex matrices.",
  },
  {
    photo: "/images/microbiology.jpg",
    photoAlt: "Microbial cultures held in a petri dish",
    role: "Microbiology & molecular",
    title: "Microbiology & biotechnology",
    text: "Microbiologists and molecular biologists supporting testing, gene expression, diagnostics and culture-based studies.",
  },
  {
    photo: "/images/formulation.jpg",
    photoAlt: "Formulation scientist inspecting tablets from a tablet press",
    role: "Formulation & manufacturing",
    title: "Formulation & process",
    text: "Formulation scientists and process specialists developing dosage forms and supporting trial batch manufacture.",
  },
  {
    photo: "/images/biosafety.jpg",
    photoAlt: "Scientist performing a precise laboratory measurement",
    role: "Quality & documentation",
    title: "Quality assurance",
    text: "Documentation, review and compliance specialists maintaining study records and releasing data with confidence.",
  },
];

export const sectorList = [
  "Pharmaceutical",
  "Biotechnology",
  "Biopharmaceutical",
  "Medical devices",
  "Nutraceuticals",
  "Agrochemical",
  "Cosmetics",
  "Chemicals",
  "Food & beverage",
  "Environmental",
];

export const seoMarkets = ["United States", "United Kingdom", "Europe", "Singapore", "India", "Global"];
