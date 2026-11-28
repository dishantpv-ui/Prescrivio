import type { Service } from "../service-types";

export const pharmaceutical: Service = {
  slug: "pharmaceutical-development",
  title: "Pharmaceutical & Biopharmaceutical Development",
  navShort: "Pharmaceutical Development",
  icon: "pill",
  image: "/images/formulation.jpg",
  imageAlt: "Tablet press and formulation equipment in a pharmaceutical development laboratory",
  tagline: "From formulation concept to trial batch",
  summary:
    "Formulation studies, trial batch R&D manufacturing and pharmaceutical development support for small molecules, biologics and nutritional products.",
  metaTitle: "Pharmaceutical Formulation & Development Services | Prescrivio Solutions",
  metaDescription:
    "Pharmaceutical formulation development, trial batch R&D manufacturing, biotherapeutic research, supplement manufacturing and pharmaceutical printing support.",
  keywords: [
    "pharmaceutical formulation development",
    "trial batch manufacturing",
    "pharmaceutical development services",
    "biotherapeutic research",
    "nutritional supplement manufacturing",
    "pharmaceutical printing",
  ],
  hero: {
    eyebrow: "Pharmaceutical development",
    headline: "Turn a formulation",
    accent: "into a product.",
    intro:
      "Development support from pre-formulation and dosage form design through trial batches, process learning and the documentation needed to scale with confidence.",
    stats: [
      { value: "Pre-formulation", label: "Material and compatibility" },
      { value: "Trial batch", label: "R&D manufacturing" },
      { value: "Scale-up", label: "Process understanding" },
    ],
  },
  overview: [
    "A formulation has to do more than hold an active ingredient. It must release it predictably, remain stable through its shelf life, survive manufacturing, and be reproducible batch after batch. Getting there is a sequence of decisions, each supported by data.",
    "We support pharmaceutical, biopharmaceutical and nutraceutical organisations with formulation studies, trial batch manufacture and development documentation — working at the scale appropriate to the stage, from feasibility batches to material for early studies.",
  ],
  background: {
    heading: "Formulation as a series of trade-offs",
    paragraphs: [
      "Pre-formulation establishes what the active ingredient will tolerate: solubility, polymorphism, particle size, hygroscopicity and compatibility with likely excipients. Those properties constrain the dosage form long before a process is chosen.",
      "Formulation development then balances performance against manufacturability. A tablet that compresses well may dissolve slowly; a suspension that is stable may be difficult to fill. Trial batches turn those trade-offs into observable behaviour, revealing where a process is sensitive and what controls are needed before scale-up.",
    ],
  },
  scope: [
    { name: "Biotherapeutic research and development", text: "Development support for biological and biopharmaceutical candidates, including formulation and stability considerations." },
    { name: "Pharmaceutical formulation studies", text: "Pre-formulation, excipient compatibility and dosage form design for solid, liquid and semi-solid products." },
    { name: "Trial batch R&D manufacturing", text: "Development-scale batches for feasibility, stability and early clinical or evaluation supply." },
    { name: "Pharmaceutical drug manufacturing", text: "Manufacturing support and process execution for pharmaceutical products within agreed scope." },
    { name: "Nutritional supplement manufacturing", text: "Production support for capsules, tablets, powders and other supplement formats." },
    { name: "Pharmaceutical printing", text: "Specialist printing for pharmaceutical and supplement packaging and product identification requirements." },
    { name: "B2B marketing support", text: "Technical and commercial support materials for nutritional supplement and pharmaceutical products." },
  ],
  applications: [
    "Dosage form selection and feasibility",
    "Excipient compatibility and stability screening",
    "Trial batches for evaluation or early studies",
    "Process sensitivity and scale-up understanding",
    "Supplement product development",
    "Packaging and identification requirements",
  ],
  industries: ["Pharmaceutical", "Biopharmaceutical", "Nutraceuticals", "Biotechnology", "Contract manufacturing"],
  deliverables: [
    "Formulation development report with rationale",
    "Excipient compatibility and stability data",
    "Trial batch manufacturing records",
    "In-process and finished product test results",
    "Process description and critical parameters",
    "Recommendations for scale-up and further work",
  ],
  capabilities: [
    { title: "Pre-formulation", text: "Material characterisation and compatibility work that narrows the formulation space early." },
    { title: "Dosage form development", text: "Solid, liquid and semi-solid formulation design matched to the molecule and the patient need." },
    { title: "Trial batch manufacture", text: "Development-scale production with records suitable for review and transfer." },
    { title: "Process understanding", text: "Identification of sensitive steps and parameters before scale-up commitments are made." },
  ],
  faqs: [
    {
      q: "At what stage should we involve you?",
      a: "As early as the dosage form is being considered. Pre-formulation questions are cheaper to answer before a process is fixed, and early involvement usually reduces the number of trial batches required later.",
    },
    {
      q: "Can you manufacture material for early studies?",
      a: "Trial batch R&D manufacturing is scoped for feasibility, stability and early evaluation supply. Quantities, documentation and any onward use are agreed before the batch is scheduled.",
    },
    {
      q: "Do you work with nutritional supplements as well as pharmaceuticals?",
      a: "Yes. Supplement formats are developed and manufactured with the same attention to content uniformity, stability and label claims, while recognising the different requirements that apply to that product class.",
    },
    {
      q: "How do you handle technology transfer?",
      a: "Transfer is planned as a documented package: process description, critical parameters, analytical methods and batch records. We review the receiving site's constraints with the client so the transfer is realistic rather than theoretical.",
    },
  ],
  related: ["pharmacology-drug-development", "analytical-chemistry-testing", "nutraceuticals-supplements"],
};
