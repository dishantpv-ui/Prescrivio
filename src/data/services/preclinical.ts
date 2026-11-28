import type { Service } from "../service-types";

export const preclinical: Service = {
  slug: "preclinical-research-toxicology",
  title: "Preclinical Research & Toxicology",
  navShort: "Preclinical & Toxicology",
  icon: "microscope",
  image: "/images/preclinical-toxicology.jpg",
  imageAlt: "Scientist examining cell culture plates in a toxicology laboratory",
  tagline: "Safety assessment that stands up to scrutiny",
  summary:
    "In-vitro and in-vivo toxicology, biological risk assessment and independent testing that establish a defensible safety profile before clinical or commercial commitment.",
  metaTitle: "Preclinical Research & Toxicology Services | Prescrivio Solutions",
  metaDescription:
    "In-vitro and in-vivo toxicology studies, preclinical research, biological risk assessments and third-party pharmaceutical testing from a multidisciplinary scientific team.",
  keywords: [
    "preclinical research services",
    "in-vitro toxicology testing",
    "in-vivo toxicology studies",
    "preclinical CRO services",
    "toxicological risk assessment",
    "herbal supplement efficacy studies",
  ],
  hero: {
    eyebrow: "Preclinical research",
    headline: "Establish safety early.",
    accent: "Proceed with confidence.",
    intro:
      "Toxicology and preclinical studies designed around the decision you need to make — characterising hazard, defining dose–response and de-risking the next stage of development.",
    stats: [
      { value: "In-vitro", label: "Screening and mechanistic models" },
      { value: "In-vivo", label: "Dose-range and repeat-dose studies" },
      { value: "Independent", label: "Third-party verification" },
    ],
  },
  overview: [
    "Toxicology is where a promising molecule, biologic or botanical preparation meets the question that matters most: is it safe enough to take forward? Our preclinical team designs and runs studies that characterise hazard, establish dose–response relationships and surface the endpoints that later clinical, regulatory or commercial work will depend on.",
    "We support pharmaceutical, biopharmaceutical, nutraceutical and chemical organisations that need an independent scientific partner for safety evaluation — whether that is a first look at a new chemical entity, a bridge study for a reformulated product, or verification of data generated elsewhere.",
  ],
  background: {
    heading: "Why preclinical safety assessment matters",
    paragraphs: [
      "Preclinical work sits between discovery and first-in-human use. It is the point at which in-vitro signals are confirmed in a living system, exposure is related to effect, and the reversibility of any findings is understood. Good preclinical data reduce the risk of expensive late-stage failure and give clinical teams a rational starting dose.",
      "Requirements differ by market, product class and intended use. A botanical supplement, a topical formulation and an injectable biologic will not share a study design. We build programmes around route, duration, target population and the technical guidance that applies to the intended market — and we say clearly what a study can and cannot support.",
    ],
  },
  scope: [
    { name: "In-vitro toxicology studies", text: "Cell-based cytotoxicity, viability and mechanistic screens used to rank candidates and identify hazard early." },
    { name: "In-vivo toxicology studies", text: "Dose-range finding and repeat-dose designs with clinical observation, body weight, and gross and histopathological assessment." },
    { name: "Preclinical toxicology research", text: "Exploratory and investigative studies that explain a finding rather than simply record it." },
    { name: "Biological and toxicological risk assessments", text: "Structured evaluation of hazard, exposure and uncertainty, with conclusions written for technical and non-technical readers." },
    { name: "Preclinical studies", text: "Efficacy, safety and supporting biology packages planned as a coherent programme rather than isolated tests." },
    { name: "Third-party testing", text: "Independent testing of pharmaceutical and biopharmaceutical materials, including verification of supplier or partner data." },
    { name: "Herbal supplement efficacy studies", text: "Biological evaluation of botanical preparations, extracts and traditional formulations against defined endpoints." },
  ],
  applications: [
    "Early candidate selection and hazard ranking",
    "Safety support for reformulation or process change",
    "Botanical and herbal supplement substantiation",
    "Impurity and degradant safety evaluation",
    "Independent verification of third-party data",
    "Preclinical packages ahead of clinical planning",
  ],
  industries: ["Pharmaceutical", "Biotechnology", "Nutraceuticals", "Chemicals", "Medical devices"],
  deliverables: [
    "Study protocol with scientific rationale and acceptance criteria",
    "Raw data, analysis and supporting records",
    "Dose–response interpretation and no-observed-effect-level derivation where applicable",
    "Toxicological risk assessment report",
    "Integrated summary suitable for onward regulatory discussion",
    "Defensible documentation package for audit or partner review",
  ],
  capabilities: [
    { title: "In-vitro screening", text: "Rapid, well-controlled cell-based work for candidate ranking and mechanistic questions." },
    { title: "In-vivo study conduct", text: "Dose-range and repeat-dose studies with structured clinical and pathological endpoints." },
    { title: "Risk assessment", text: "Hazard and exposure evaluation with explicit assumptions, uncertainty and limitations." },
    { title: "Independent verification", text: "Third-party testing and data review for supply-chain, partner or regulatory confidence." },
  ],
  faqs: [
    {
      q: "Can you design a study to a specific regulatory guideline?",
      a: "We design programmes with reference to the technical guidance that applies to the intended market and product class. Because scope and applicability vary by study type, the specific guideline basis, documentation expectations and any accreditation status are confirmed with our team in writing before a study begins.",
    },
    {
      q: "How do you decide which model or species to use?",
      a: "Model and species selection follow from the test article, route of administration, intended indication and the question the study must answer. We propose the design in the protocol and explain the reasoning before work starts.",
    },
    {
      q: "Can you evaluate a botanical or herbal product?",
      a: "Yes. Botanical preparations are assessed with attention to extract composition, standardisation and the claimed use. Efficacy and safety endpoints are defined together so the resulting data support the claim being made.",
    },
    {
      q: "What happens if a study produces unexpected findings?",
      a: "We report what the data show. Unexpected findings are reviewed with the client, documented, and where useful followed by investigative work to explain the mechanism rather than leaving an unexplained result.",
    },
    {
      q: "How is client confidentiality handled?",
      a: "Client identity, compound structures and study data are treated as confidential. Access is limited to the project team, and any external communication uses anonymised descriptions.",
    },
  ],
  related: ["pharmacology-drug-development", "medical-device-biosafety", "analytical-chemistry-testing"],
};
