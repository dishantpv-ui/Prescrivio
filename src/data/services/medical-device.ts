import type { Service } from "../service-types";

export const medicalDevice: Service = {
  slug: "medical-device-biosafety",
  title: "Medical Device & Biological Safety",
  navShort: "Medical Device Safety",
  icon: "shield",
  image: "/images/biosafety.jpg",
  imageAlt: "Scientist handling a medical device sample at a biological safety workstation",
  tagline: "Biological safety, assessed in context",
  summary:
    "Biocompatibility evaluation, biological and toxicological risk assessment, and extractables and leachables studies for medical devices and combination products.",
  metaTitle: "Medical Device Biocompatibility & Biological Safety | Prescrivio",
  metaDescription:
    "Medical device biocompatibility evaluation, biological risk assessments, toxicological risk assessments and extractables and leachables studies for device manufacturers.",
  keywords: [
    "biocompatibility testing",
    "medical device biocompatibility evaluation",
    "biological risk assessment",
    "toxicological risk assessment",
    "extractables and leachables studies",
  ],
  hero: {
    eyebrow: "Medical device safety",
    headline: "Every material",
    accent: "has a conversation with the body.",
    intro:
      "Biocompatibility and biological safety assessment that considers the device, its materials, its contact duration and the patient — not just a standard test list.",
    stats: [
      { value: "Materials", label: "And contact surfaces" },
      { value: "Exposure", label: "Route and duration" },
      { value: "Risk", label: "Biological and toxicological" },
    ],
  },
  overview: [
    "A medical device is a assembly of materials, each of which can release something into the body. Biocompatibility evaluation asks whether the device, as used, presents an acceptable biological risk — a question that depends on contact type, duration and the vulnerable population involved.",
    "We support device manufacturers and developers with biological evaluation, toxicological risk assessment and extractables and leachables work, connecting analytical findings to their clinical significance rather than delivering test results without context.",
  ],
  background: {
    heading: "The logic of biological evaluation",
    paragraphs: [
      "Biological evaluation begins with the material and the contact scenario. A device that touches intact skin for a few hours presents a very different exposure profile from an implant in contact with blood for years. The evaluation plan should follow from that difference, not from a fixed menu applied to every product.",
      "Where extractables and leachables data exist, they inform the toxicological risk assessment: what could migrate, at what concentration, and whether that concentration is acceptable given the exposure. Where data are missing, the assessment identifies the gaps that testing needs to close.",
    ],
  },
  scope: [
    { name: "Medical device biocompatibility evaluation", text: "Biological evaluation planning and testing based on material, contact category and duration." },
    { name: "Biological risk assessments", text: "Structured assessment of biological hazards, exposure and the adequacy of existing evidence." },
    { name: "Toxicological risk assessments", text: "Hazard identification and exposure-based evaluation of extractables, leachables and material constituents." },
    { name: "Extractables and leachables studies", text: "Extraction design, sensitive analysis and interpretation for device materials and combination products." },
  ],
  applications: [
    "New device material qualification",
    "Supplier or material change evaluation",
    "Combination product safety support",
    "Packaging and contact material assessment",
    "Gap analysis against biological evaluation expectations",
    "Investigating an unexpected clinical observation",
  ],
  industries: ["Medical devices", "Healthcare", "Pharmaceutical", "Biotechnology", "Packaging"],
  deliverables: [
    "Biological evaluation plan with rationale",
    "Biocompatibility test data where required",
    "Extractables and leachables report",
    "Toxicological risk assessment with exposure assumptions",
    "Material and supplier comparison",
    "Summary suitable for technical file inclusion",
  ],
  capabilities: [
    { title: "Evaluation planning", text: "A documented plan that maps contact category and duration to the evidence actually needed." },
    { title: "Material characterisation", text: "Analytical identification of constituents and potential migrants." },
    { title: "Toxicological assessment", text: "Exposure-based interpretation with explicit uncertainty and data gaps." },
    { title: "Combination products", text: "Assessment where device, drug or biologic components interact." },
  ],
  faqs: [
    {
      q: "Do all devices need the same biocompatibility tests?",
      a: "No. The appropriate evaluation depends on the nature of body contact and its duration, alongside material composition and available data. Applying a fixed test battery to every device is neither necessary nor sufficient.",
    },
    {
      q: "What is a toxicological risk assessment for a device?",
      a: "It combines identified chemicals, the amount that could reach the patient, and toxicological reference values to judge whether the exposure is acceptable. Where a constituent has no established limit, the assessment explains the uncertainty and what further data would resolve it.",
    },
    {
      q: "Can you assess a material change without full re-testing?",
      a: "Often a gap assessment can establish what existing data still cover and where new work is needed. The conclusion depends on the change, the material's role and the contact scenario, and is documented rather than assumed.",
    },
    {
      q: "How do extractables and leachables fit with biocompatibility?",
      a: "They are complementary. Biological testing observes the response of a system; extractables and leachables identify and quantify what might cause it. Together they support a defensible safety argument.",
    },
  ],
  related: ["preclinical-research-toxicology", "analytical-chemistry-testing", "cosmetics-personal-care"],
};
