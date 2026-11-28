import type { IconName } from "../lib/icons";

export interface Industry {
  slug: string;
  name: string;
  short: string;
  icon: IconName;
  summary: string;
  challenge: string;
  services: string[];
  points: string[];
}

export const industries: Industry[] = [
  {
    slug: "pharmaceutical",
    name: "Pharmaceutical Industry",
    short: "Pharma",
    icon: "pill",
    summary:
      "Development, analytical and safety support across small-molecule and formulation programmes.",
    challenge:
      "Pharmaceutical teams must move candidates forward on incomplete data while keeping every decision traceable. The analytical and toxicological evidence that supports a formulation or a specification is often produced by several suppliers, which slows interpretation and fragments the record.",
    services: ["preclinical-research-toxicology", "pharmacology-drug-development", "analytical-chemistry-testing", "pharmaceutical-development"],
    points: [
      "Preclinical safety and PK/PD support",
      "Method development, validation and stability",
      "Formulation and trial batch development",
      "Impurity and degradation product characterisation",
    ],
  },
  {
    slug: "biotechnology",
    name: "Biotechnology & Biopharmaceuticals",
    short: "Biotech",
    icon: "dna",
    summary:
      "Molecular biology, biotherapeutic characterisation and biological evaluation for biologics developers.",
    challenge:
      "Biologics are structurally complex and sensitive to process conditions. Small changes in expression or purification can alter the product in ways that only careful characterisation reveals, and early-stage companies often need scientific depth before they need scale.",
    services: ["microbiology-biotechnology", "pharmacology-drug-development", "preclinical-research-toxicology", "analytical-chemistry-testing"],
    points: [
      "Gene cloning, expression and strain work",
      "Biotherapeutic research and development",
      "Biological and toxicological evaluation",
      "Analytical characterisation of complex products",
    ],
  },
  {
    slug: "medical-devices",
    name: "Healthcare & Medical Devices",
    short: "Medical devices",
    icon: "heart",
    summary:
      "Biocompatibility, biological risk and extractables and leachables assessment for device and combination products.",
    challenge:
      "Device safety depends on materials, contact duration and patient population together. Regulators expect a reasoned biological evaluation rather than a fixed test list, and material changes late in development can reopen questions that were thought settled.",
    services: ["medical-device-biosafety", "analytical-chemistry-testing", "preclinical-research-toxicology"],
    points: [
      "Biological evaluation planning",
      "Toxicological risk assessment",
      "Extractables and leachables studies",
      "Material change and supplier evaluation",
    ],
  },
  {
    slug: "nutraceuticals",
    name: "Nutraceuticals & Dietary Supplements",
    short: "Nutraceuticals",
    icon: "leaf",
    summary:
      "Ingredient characterisation, efficacy and stability testing, and supplement development.",
    challenge:
      "Supplement brands must substantiate claims for products whose actives vary with source and processing. Bioavailability is often the limiting factor, and shelf-life claims require viability or potency data that hold up over time.",
    services: ["nutraceuticals-supplements", "microbiology-biotechnology", "analytical-chemistry-testing", "pharmaceutical-development"],
    points: [
      "Botanical and ingredient characterisation",
      "Efficacy and bioavailability studies",
      "Probiotic and prebiotic testing",
      "Supplement formulation and manufacture",
    ],
  },
  {
    slug: "agrochemical",
    name: "Agrochemical Industry",
    short: "Agrochemical",
    icon: "factory",
    summary:
      "Toxicological evaluation, residue and formulation analysis, and environmental assessment support.",
    challenge:
      "Agrochemical products are evaluated on human safety and environmental fate simultaneously. Formulation choices affect both, and analytical methods must perform in difficult matrices such as soil, crop material and water.",
    services: ["preclinical-research-toxicology", "analytical-chemistry-testing", "pharmaceutical-development"],
    points: [
      "Toxicological and biological evaluation",
      "Residue and formulation analytical support",
      "Environmental and water assessment",
      "Formulation and stability studies",
    ],
  },
  {
    slug: "cosmetics",
    name: "Cosmetics & Personal Care",
    short: "Cosmetics",
    icon: "sparkle",
    summary:
      "Formulation development, preservative efficacy, stability and product performance evaluation.",
    challenge:
      "Cosmetic products are judged on both performance and experience. Preservation, emulsion stability and packaging compatibility must be resolved before launch, while claims need evidence that reflects how the product is actually used.",
    services: ["cosmetics-personal-care", "microbiology-biotechnology", "analytical-chemistry-testing"],
    points: [
      "Formulation and reformulation studies",
      "Preservative efficacy and microbial limits",
      "Stability and packaging compatibility",
      "Product performance evaluation",
    ],
  },
  {
    slug: "chemicals",
    name: "Chemicals & Industrial Research",
    short: "Chemicals",
    icon: "beaker",
    summary:
      "Chemical characterisation, industrial testing and applied research for industrial products.",
    challenge:
      "Industrial products move through supply chains where composition and performance must be reproducible. Unknown signals in a chromatogram or a failed batch can halt production until the cause is identified.",
    services: ["analytical-chemistry-testing", "preclinical-research-toxicology", "microbiology-biotechnology"],
    points: [
      "Composition and purity testing",
      "Impurity and unknown identification",
      "Material compatibility studies",
      "Applied research and method development",
    ],
  },
  {
    slug: "food-beverage",
    name: "Food & Beverage",
    short: "Food & beverage",
    icon: "cup",
    summary:
      "Composition, contaminant and microbiological testing that supports safety and shelf life.",
    challenge:
      "Food and beverage producers balance shelf life, sensory quality and microbiological safety. Spoilage organisms and process changes can undermine a product that previously performed reliably.",
    services: ["microbiology-biotechnology", "analytical-chemistry-testing", "nutraceuticals-supplements"],
    points: [
      "Microbiological safety and spoilage testing",
      "Nutritional and contaminant analysis",
      "Shelf-life and challenge studies",
      "Functional ingredient evaluation",
    ],
  },
  {
    slug: "environmental",
    name: "Environmental & Water Testing",
    short: "Environmental",
    icon: "droplet",
    summary:
      "Water, wastewater and environmental sample analysis with interpretation that supports decisions.",
    challenge:
      "Environmental data carry consequences for permits, remediation and public health. Sampling design, detection limits and quality control matter as much as the analytical result itself.",
    services: ["analytical-chemistry-testing", "microbiology-biotechnology"],
    points: [
      "Potable and process water testing",
      "Wastewater and discharge analysis",
      "Soil and pollution assessment",
      "Microbiological water quality",
    ],
  },
];

export function getIndustry(slug: string): Industry | undefined {
  return industries.find((i) => i.slug === slug);
}
