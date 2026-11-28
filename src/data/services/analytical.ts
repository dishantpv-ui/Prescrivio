import type { Service } from "../service-types";

export const analytical: Service = {
  slug: "analytical-chemistry-testing",
  title: "Analytical Chemistry & Testing",
  navShort: "Analytical Chemistry",
  icon: "flask",
  image: "/images/analytical-chemistry.jpg",
  imageAlt: "Liquid chromatography and mass spectrometry instruments in an analytical laboratory",
  tagline: "Data that describe the product precisely",
  summary:
    "Method development, pharmaceutical analytical testing, extractables and leachables studies, stability and chemical characterisation across complex matrices.",
  metaTitle: "Analytical Chemistry & Pharmaceutical Testing | Prescrivio Solutions",
  metaDescription:
    "Pharmaceutical analytical testing, extractables and leachables studies, stability studies, chemical characterisation, water, food and environmental testing services.",
  keywords: [
    "pharmaceutical analytical testing",
    "extractables and leachables studies",
    "analytical chemistry services",
    "stability studies",
    "chemical characterisation",
    "water testing services",
    "food testing laboratory",
  ],
  hero: {
    eyebrow: "Analytical chemistry",
    headline: "Measure what matters.",
    accent: "Prove what you claim.",
    intro:
      "Analytical programmes that establish identity, purity, potency, stability and leachables — with methods documented well enough to be repeated, transferred and defended.",
    stats: [
      { value: "E&L", label: "Extractables and leachables" },
      { value: "Stability", label: "Real-time and accelerated" },
      { value: "Trace", label: "Impurity characterisation" },
    ],
  },
  overview: [
    "Every specification, stability claim and safety decision rests on a measurement. Our analytical chemists develop and run methods that answer specific questions about composition, purity and behaviour over time, using techniques matched to the matrix rather than a single default approach.",
    "We work with pharmaceutical, biopharmaceutical, nutraceutical, food, chemical and environmental clients — from method development and validation through routine testing, stability programmes and investigative characterisation of unknown signals.",
  ],
  background: {
    heading: "The role of analytical data in development",
    paragraphs: [
      "Analytical chemistry provides the evidence base for pharmaceutical development. Identity confirms the right molecule; assay and impurity methods define how much of it is present and what else is there; dissolution and release testing describe performance; stability studies establish how all of this changes with time and storage.",
      "Packaging and manufacturing systems introduce their own risk. Extractables and leachables studies identify compounds that can migrate from contact materials into a product, then assess whether the levels observed are meaningful. The work requires sensitive methods, suitable blanks and careful interpretation — a detected peak is not automatically a safety concern, and an undetected one is only reassuring if the method was capable of finding it.",
    ],
  },
  scope: [
    { name: "Analytical chemistry", text: "Method development, qualification and testing across chromatographic, spectroscopic and wet-chemical techniques." },
    { name: "Industrial chemical testing", text: "Composition, purity and performance testing for raw materials, intermediates and finished industrial products." },
    { name: "Pharmaceutical analytical testing", text: "Assay, related substances, dissolution, content uniformity and pharmacopoeial-style testing." },
    { name: "Extractables and leachables", text: "Controlled extraction studies and targeted leachables analysis for packaging, devices and process contact materials." },
    { name: "Stability studies", text: "Real-time and accelerated programmes with defined storage conditions, timepoints and trend analysis." },
    { name: "Chemical characterisation", text: "Structural and compositional characterisation of materials, impurities and degradation products." },
    { name: "Environmental pollution assessment", text: "Analytical support for soil, wastewater and industrial discharge evaluation." },
    { name: "Water testing", text: "Physical, chemical and microbiological parameters for process, potable and environmental water." },
    { name: "Food testing", text: "Composition, contaminants, additives and authenticity-related analytical testing." },
  ],
  applications: [
    "Specification setting and batch release support",
    "Impurity and degradant identification",
    "Packaging and container-closure evaluation",
    "Shelf-life and storage condition justification",
    "Raw material qualification and supplier comparison",
    "Environmental and water compliance monitoring",
  ],
  industries: ["Pharmaceutical", "Biopharmaceutical", "Food & beverage", "Chemicals", "Environmental", "Medical devices"],
  deliverables: [
    "Method development report with conditions and system suitability",
    "Validated or qualified method documentation",
    "Analytical data with chromatograms and calculations",
    "Stability summary and trend analysis",
    "Extractables and leachables assessment",
    "Certificate of analysis and technical interpretation",
  ],
  capabilities: [
    { title: "Chromatographic analysis", text: "Separation-based methods for assay, impurities and trace components in complex matrices." },
    { title: "Spectroscopic characterisation", text: "Structural and compositional analysis supporting identity and material understanding." },
    { title: "Stability programmes", text: "Storage, timepoint and trend design that supports shelf-life and packaging decisions." },
    { title: "Extractables and leachables", text: "Extraction design, sensitive detection and toxicological context for migration findings." },
  ],
  faqs: [
    {
      q: "Can you develop a method for a matrix you have not seen before?",
      a: "Yes. Method development starts with the analyte, the matrix and the required sensitivity. We agree the performance criteria before development, then demonstrate that the method meets them.",
    },
    {
      q: "What is the difference between extractables and leachables?",
      a: "Extractables are compounds that can be released from a material under controlled, often exaggerated conditions. Leachables are those actually found in the product under real storage or use. The first scopes the risk; the second confirms whether it matters.",
    },
    {
      q: "Do you support stability studies for registration?",
      a: "We design and run stability programmes with defined conditions and timepoints, and provide the data and documentation needed for onward regulatory discussion. The specific submission requirements depend on the market and product, and are confirmed at planning.",
    },
    {
      q: "Can analytical work be combined with toxicology?",
      a: "It often should be. Impurity identification, leachables data and toxicological risk assessment are closely linked, and having them handled by one organisation shortens the loop between a finding and its interpretation.",
    },
  ],
  related: ["medical-device-biosafety", "pharmaceutical-development", "microbiology-biotechnology"],
};
