import type { Service } from "../service-types";

export const pharmacology: Service = {
  slug: "pharmacology-drug-development",
  title: "Pharmacology & Drug Development",
  navShort: "Pharmacology & DMPK",
  icon: "activity",
  image: "/images/research-development.jpg",
  imageAlt: "Researcher at an advanced microscope in a darkened laboratory",
  tagline: "Understand what the molecule does — and how the body handles it",
  summary:
    "Pharmacodynamics, pharmacokinetics, enzyme kinetics and formulation evaluation that connect dose to exposure and exposure to effect.",
  metaTitle: "Pharmacology, PK/PD & DMPK Services | Prescrivio Solutions",
  metaDescription:
    "Pharmacology research, pharmacodynamic and pharmacokinetic studies, PK/PD evaluation, enzyme kinetics and biopharmaceutical R&D for drug development programmes.",
  keywords: [
    "pharmacology research services",
    "pharmacokinetic studies",
    "pharmacodynamic studies",
    "DMPK services",
    "PK/PD studies",
    "enzyme kinetics",
    "drug formulation evaluation",
  ],
  hero: {
    eyebrow: "Pharmacology & DMPK",
    headline: "Connect dose to exposure.",
    accent: "Exposure to effect.",
    intro:
      "Pharmacological and PK/PD evaluation that explains how a candidate behaves in a biological system — and what that means for formulation, dosing and the next development decision.",
    stats: [
      { value: "PD", label: "Effect and mechanism" },
      { value: "PK", label: "Absorption and exposure" },
      { value: "PK/PD", label: "Integrated interpretation" },
    ],
  },
  overview: [
    "A compound that works in a dish is only half the story. Pharmacology asks what it does in a living system; pharmacokinetics asks what the body does to it. Together they tell you whether a dose can reach the target at a level that produces the intended effect without unacceptable exposure elsewhere.",
    "We run pharmacodynamic and pharmacokinetic studies for pharmaceutical and biopharmaceutical clients, evaluate new formulations against existing ones, and interpret the resulting data in the context of the development programme rather than as a standalone table of numbers.",
  ],
  background: {
    heading: "The science behind the service",
    paragraphs: [
      "Pharmacodynamics describes the relationship between concentration at the site of action and pharmacological response — potency, maximum effect and the shape of the curve. Pharmacokinetics describes absorption, distribution, metabolism and elimination, and therefore the concentration–time profile that a dosing regimen produces.",
      "Linking the two is where development decisions become clearer. A formulation that improves exposure but loses effect, or a modified-release design that flattens a peak without changing total exposure, is best understood through an integrated PK/PD view. Enzyme kinetics adds mechanistic detail for targets where inhibition or turnover determines the response.",
    ],
  },
  scope: [
    { name: "Pharmacology research", text: "In-vitro and in-vivo studies characterising biological activity, potency and mechanism." },
    { name: "Pharmacodynamics (PD)", text: "Dose–response and time-course evaluation of effect, including biomarker-linked endpoints where relevant." },
    { name: "Pharmacokinetics (PK)", text: "Exposure assessment across routes and formulations, with attention to sampling design and assay quality." },
    { name: "PK/PD evaluation of new formulations", text: "Integrated comparison of new and reference formulations to support formulation selection." },
    { name: "Enzyme kinetics", text: "Kinetic characterisation of inhibition, substrate turnover and mechanism to inform target engagement." },
    { name: "Drug formulation evaluation", text: "Biological performance assessment of dosage forms, including release and bioavailability considerations." },
    { name: "Biopharmaceutical R&D", text: "Pharmacological and PK support for biologics and biopharmaceutical candidates." },
  ],
  applications: [
    "Candidate selection and potency ranking",
    "Formulation screening and change evaluation",
    "Dose selection and dosing interval rationale",
    "Mechanism-of-action investigation",
    "Generic and biosimilar comparability support",
    "Bridging studies after process change",
  ],
  industries: ["Pharmaceutical", "Biotechnology", "Biopharmaceutical", "Nutraceuticals", "Veterinary"],
  deliverables: [
    "Study design with sampling and endpoint rationale",
    "Concentration and response datasets with analysis",
    "PK parameters and exposure interpretation",
    "PK/PD relationship analysis",
    "Formulation comparison report",
    "Recommendations for the next development stage",
  ],
  capabilities: [
    { title: "PD study design", text: "Endpoint selection and time-course planning matched to the mechanism and the decision." },
    { title: "PK characterisation", text: "Exposure assessment with sampling schedules built around the compound and route." },
    { title: "PK/PD integration", text: "Joint interpretation of exposure and effect to support dose and formulation decisions." },
    { title: "Enzyme and receptor work", text: "Kinetic and mechanistic studies that explain activity at the target level." },
  ],
  faqs: [
    {
      q: "Do you run standalone PK studies or only full programmes?",
      a: "Both. Many clients begin with a single PK or PD study to answer a specific question; others ask us to plan a staged programme covering several formulations or timepoints. Scope is agreed before work begins.",
    },
    {
      q: "Can you compare a new formulation with our existing product?",
      a: "Yes. Comparative evaluation is a common request. We agree the reference product, the endpoints and the acceptance criteria in advance so the comparison is meaningful rather than descriptive.",
    },
    {
      q: "How do you handle bioanalytical support?",
      a: "PK work depends on reliable measurement. Where an assay already exists we review its suitability for the matrix and concentration range; where it does not, method development is scoped as part of the study.",
    },
    {
      q: "Is enzyme kinetics relevant outside small molecules?",
      a: "Kinetic characterisation is most directly applied to enzymatic targets and small-molecule modulators, but the underlying principles inform mechanism questions for a wider range of modalities.",
    },
  ],
  related: ["preclinical-research-toxicology", "pharmaceutical-development", "analytical-chemistry-testing"],
};
