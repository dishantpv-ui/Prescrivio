import type { Service } from "../service-types";

export const nutraceuticals: Service = {
  slug: "nutraceuticals-supplements",
  title: "Nutraceuticals & Dietary Supplements",
  navShort: "Nutraceuticals",
  icon: "leaf",
  image: "/images/nutraceutical.jpg",
  imageAlt: "Capsules, botanical powders and supplement packaging on a laboratory bench",
  tagline: "Evidence for products people take every day",
  summary:
    "Nutraceutical research, dietary supplement development, efficacy and bioavailability work, plus manufacturing support for supplement formats.",
  metaTitle: "Nutraceutical & Dietary Supplement Research Services | Prescrivio",
  metaDescription:
    "Nutraceutical research, dietary supplement development, efficacy studies, nano-encapsulated bioavailable ingredients, prebiotic and probiotic testing and supplement manufacturing.",
  keywords: [
    "nutraceutical testing services",
    "dietary supplement development",
    "nutraceutical efficacy studies",
    "nano-encapsulation bioavailability",
    "prebiotic and probiotic testing",
    "supplement manufacturing",
  ],
  hero: {
    eyebrow: "Nutraceuticals",
    headline: "Substantiate the claim.",
    accent: "Protect the brand.",
    intro:
      "Research, development and testing for supplements and functional ingredients — from ingredient characterisation and efficacy studies to bioavailable delivery formats.",
    stats: [
      { value: "Ingredient", label: "Characterisation" },
      { value: "Efficacy", label: "Biological evaluation" },
      { value: "Bioavailability", label: "Delivery formats" },
    ],
  },
  overview: [
    "The nutraceutical market moves quickly, but the evidence behind a product still has to hold. Claims need biological support, actives need to survive processing and shelf life, and delivery formats need to deliver the dose they promise.",
    "We work with supplement brands, ingredient suppliers and manufacturers on research and development: characterising botanical and nutritional ingredients, evaluating efficacy in relevant models, testing prebiotic and probiotic performance, and supporting the development of more bioavailable formulations.",
  ],
  background: {
    heading: "From ingredient to credible product",
    paragraphs: [
      "A botanical extract is not a single substance. Its composition depends on species, plant part, extraction solvent and standardisation, and those differences change biological activity. Characterisation is therefore the first step: without it, efficacy data cannot be linked to a reproducible material.",
      "Bioavailability is the second constraint. Many actives are poorly soluble or unstable in the gastrointestinal environment, so the dose in the label is not the dose that reaches circulation. Encapsulation and delivery technologies can improve exposure, but they must be evaluated rather than assumed — which is where formulation science and biological testing meet.",
    ],
  },
  scope: [
    { name: "Nutraceutical research", text: "Ingredient characterisation, literature-grounded study design and biological evaluation of nutritional actives." },
    { name: "Dietary supplement development", text: "Dosage form and formulation development for capsules, tablets, powders and liquid formats." },
    { name: "Nutraceutical efficacy studies", text: "In-vitro and in-vivo evaluation of biological effects relevant to the intended claim." },
    { name: "Nano-encapsulated ingredients", text: "Development and evaluation of encapsulated delivery systems intended to improve solubility or stability." },
    { name: "Prebiotic and probiotic testing", text: "Viability, identity, substrate utilisation and combination product assessment." },
    { name: "Nutritional supplement manufacturing", text: "Manufacturing support with attention to content uniformity, stability and documentation." },
  ],
  applications: [
    "New supplement concept development",
    "Botanical extract standardisation",
    "Efficacy support for marketing claims",
    "Bioavailability improvement studies",
    "Probiotic stability and identity",
    "Contract manufacturing transfer",
  ],
  industries: ["Nutraceuticals", "Food & beverage", "Pharmaceutical", "Cosmetics", "Biotechnology"],
  deliverables: [
    "Ingredient characterisation summary",
    "Study protocol and biological endpoints",
    "Efficacy data with interpretation",
    "Formulation and delivery system assessment",
    "Stability and compatibility results",
    "Development report supporting the product claim",
  ],
  capabilities: [
    { title: "Botanical characterisation", text: "Composition and standardisation assessment before efficacy work begins." },
    { title: "Efficacy evaluation", text: "Biological models selected to reflect the intended benefit rather than a convenient endpoint." },
    { title: "Delivery and encapsulation", text: "Formulation approaches that address solubility, stability and release." },
    { title: "Supplement manufacture", text: "Development and production support across common supplement formats." },
  ],
  faqs: [
    {
      q: "Can you help substantiate a structure-function claim?",
      a: "We design biological studies around the effect being claimed and report what the data support. The regulatory basis for a claim varies by market, so the intended market and wording should be agreed before the study is designed.",
    },
    {
      q: "What does nano-encapsulation involve?",
      a: "Encapsulation packages an active ingredient in a carrier system to protect it or improve its dispersion and absorption. Development covers carrier selection, loading, characterisation and an evaluation of whether the intended benefit is actually achieved.",
    },
    {
      q: "Do you test probiotic stability through shelf life?",
      a: "Yes. Viability over time, under defined storage conditions, is central to a probiotic claim. Identity confirmation alongside viability prevents a stability result from being attributed to the wrong organism.",
    },
    {
      q: "Can you manufacture a batch for a new supplement brand?",
      a: "We support supplement development and manufacturing within agreed scope, including formulation, trial batches and documentation. Volumes and commercial terms are discussed directly with our team.",
    },
  ],
  related: ["microbiology-biotechnology", "pharmaceutical-development", "analytical-chemistry-testing"],
};
