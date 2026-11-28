import type { Article } from "./insights-types";

export const partOne: Article[] = [
  {
    slug: "in-vitro-vs-in-vivo-toxicology",
    title: "In-vitro vs in-vivo toxicology: choosing the right starting point",
    category: "Toxicology",
    dateISO: "2026-10-14",
    dateLabel: "14 October 2026",
    readTime: "6 min read",
    excerpt:
      "Both approaches answer safety questions, but they answer different ones. A practical look at how to sequence in-vitro and in-vivo work so each study earns its place.",
    author: "Prescrivio Scientific Team",
    image: "/images/preclinical-toxicology.jpg",
    imageAlt: "Cell culture plates prepared for in-vitro toxicology testing",
    metaTitle: "In-Vitro vs In-Vivo Toxicology: Choosing a Starting Point | Prescrivio",
    metaDescription:
      "How to sequence in-vitro screening and in-vivo toxicology studies, what each model can and cannot tell you, and how to design a preclinical programme that avoids wasted work.",
    sections: [
      {
        id: "different-questions",
        heading: "Two approaches, two different questions",
        body: [
          "In-vitro toxicology asks what happens to cells when they meet a substance. It is fast, controllable and inexpensive per data point, which makes it well suited to ranking candidates and exploring mechanism. What it cannot do is reproduce the exposure, metabolism and systemic response of a living organism.",
          "In-vivo toxicology asks what happens to the whole system. Absorption, distribution, metabolism and excretion all shape the concentration that reaches a tissue, and those processes are absent from a dish. The trade-off is cost, time and ethical responsibility, which is why in-vivo work should answer a question that in-vitro data cannot.",
        ],
      },
      {
        id: "sequencing",
        heading: "Sequencing the work",
        body: [
          "A common and effective pattern is to use in-vitro screening to narrow the field, then in-vivo work to confirm and characterise. Concentration–response data from cell models can guide dose selection and reduce the number of animals required in the confirmatory stage.",
          "The pattern fails when in-vitro results are treated as a substitute for systemic data. A compound that is clean in a hepatocyte assay can still produce findings in a repeat-dose study once metabolism and accumulation are involved. The reverse is also true: an in-vitro signal at an unrealistically high concentration may never be relevant in vivo.",
        ],
        list: [
          "Use in-vitro work to rank, screen and explain mechanism",
          "Use in-vivo work to establish systemic exposure and reversibility",
          "Let early in-vivo tolerability data inform later dose groups",
          "Report the limitations of each model alongside its results",
        ],
      },
      {
        id: "material-constraints",
        heading: "When material is limited",
        body: [
          "Early programmes rarely have the compound they would like. Staggered designs that generate tolerability data from a small first cohort allow later dose groups to be adjusted rather than repeated. This is not a shortcut around good design; it is good design under constraint.",
          "Where material is genuinely insufficient for in-vivo work, the honest answer may be to defer it rather than run an underpowered study that cannot support a conclusion. A study that produces uninterpretable data costs more than one that was never started.",
        ],
      },
      {
        id: "documentation",
        heading: "The output matters as much as the model",
        body: [
          "A toxicology package is judged on whether its conclusions follow from its data. That means stating the model, the exposure achieved, the endpoints measured and the uncertainty that remains. A table of findings without interpretation pushes the hardest part of the work back to the reader.",
          "Where a programme is intended for onward regulatory discussion, the applicable technical guidance and documentation expectations should be agreed before the first study begins. Retrofitting a package to a guideline is considerably more expensive than designing for it.",
        ],
      },
    ],
    takeaways: [
      "In-vitro and in-vivo studies answer different questions; neither replaces the other.",
      "Screening first, confirming second usually reduces animal use and total cost.",
      "Limited material calls for staged designs, not smaller, underpowered studies.",
      "Interpretation and documented limitations are part of the deliverable.",
    ],
    related: ["pharmacology-drug-development", "medical-device-biosafety"],
  },
  {
    slug: "what-pk-pd-tells-you",
    title: "What PK/PD actually tells you about a formulation",
    category: "DMPK & PK/PD",
    dateISO: "2026-09-30",
    dateLabel: "30 September 2026",
    readTime: "7 min read",
    excerpt:
      "Exposure and effect are usually reported separately. Brought together, they explain why one formulation works, another does not, and what a dose change will actually do.",
    author: "Prescrivio Scientific Team",
    image: "/images/research-development.jpg",
    imageAlt: "Researcher analysing pharmacokinetic data on laboratory instruments",
    metaTitle: "PK/PD Explained: Exposure, Effect and Formulation Decisions | Prescrivio",
    metaDescription:
      "A practical explanation of pharmacokinetics, pharmacodynamics and integrated PK/PD interpretation for formulation selection and dose rationale.",
    sections: [
      {
        id: "pk-basics",
        heading: "Pharmacokinetics: what the body does",
        body: [
          "Pharmacokinetics describes the concentration of a drug over time. Absorption determines how much enters circulation and how quickly; distribution determines where it goes; metabolism and elimination determine how long it stays. The resulting curve — and its peak, trough and total exposure — is what a dosing regimen actually produces.",
          "Formulation changes the front end of that curve. Particle size, salt form, release technology and excipient choice can all alter the rate and extent of absorption without changing the active ingredient. That is why two products with the same label strength can behave differently in the body.",
        ],
      },
      {
        id: "pd-basics",
        heading: "Pharmacodynamics: what the drug does",
        body: [
          "Pharmacodynamics describes the relationship between concentration and effect. Potency tells you how much is needed; the maximum effect tells you what is achievable; the slope tells you how forgiving the response is to variation in exposure.",
          "A PD curve measured in isolation can be misleading if the concentrations used are not achievable in vivo. The useful question is not whether an effect occurs at a concentration, but whether that concentration can be reached and maintained at a tolerated dose.",
        ],
      },
      {
        id: "integration",
        heading: "Where integration changes the decision",
        body: [
          "A modified-release formulation might lower the peak concentration while keeping total exposure similar. Reported as PK alone, this looks like a modest change. Reported as PK/PD, it may explain a reduction in peak-related side effects with preserved efficacy — or a loss of effect if the response depends on reaching a threshold.",
          "The same logic applies to dose selection. If the exposure–response relationship is steep, small differences in formulation or patient variability matter a great deal. If it is flat, the programme has more room. Neither conclusion is visible from a PK table on its own.",
        ],
        list: [
          "Ask what exposure the formulation delivers, not just how much drug it contains",
          "Check whether the PD effect occurs at achievable concentrations",
          "Interpret peak and trough against the effect being targeted",
          "Use the combined relationship to justify dose and release profile",
        ],
      },
      {
        id: "practical",
        heading: "Designing a study that can be integrated",
        body: [
          "Integrated interpretation is easier when the study is designed for it. Sampling schedules should capture the relevant part of the curve, PD endpoints should be measured on a compatible timescale, and the assay must be sensitive enough across the concentration range of interest.",
          "It is worth agreeing the analysis plan before samples are generated. Retrospective integration of mismatched datasets is possible, but it rarely produces the clarity that a planned PK/PD study does.",
        ],
      },
    ],
    takeaways: [
      "PK describes exposure; PD describes response; the decision lives in the relationship.",
      "Formulation changes can alter exposure without changing the active ingredient.",
      "PD effects only matter at concentrations that can be achieved and tolerated.",
      "Plan sampling and endpoints together so the datasets can be integrated.",
    ],
    related: ["pharmacology-drug-development", "pharmaceutical-development"],
  },
  {
    slug: "extractables-leachables-peak-is-not-risk",
    title: "Extractables and leachables: a detected peak is not automatically a risk",
    category: "Analytical Chemistry",
    dateISO: "2026-09-08",
    dateLabel: "8 September 2026",
    readTime: "6 min read",
    excerpt:
      "Trace analysis can find almost anything if the method is sensitive enough. The scientific question is whether what was found matters — and that requires exposure and toxicology, not just chromatography.",
    author: "Prescrivio Scientific Team",
    image: "/images/analytical-chemistry.jpg",
    imageAlt: "Chromatography instrument used for extractables and leachables analysis",
    metaTitle: "Extractables & Leachables: Interpreting Trace Findings | Prescrivio",
    metaDescription:
      "How extractables and leachables studies are designed, why detection is not the same as risk, and how analytical findings connect to toxicological assessment.",
    sections: [
      {
        id: "definitions",
        heading: "Extractables versus leachables",
        body: [
          "Extractables are compounds that can be released from a material under controlled, often exaggerated conditions — elevated temperature, aggressive solvent, extended contact. The purpose is to map what a material could release, not to predict what a patient will receive.",
          "Leachables are compounds actually found in the product under real storage or use conditions. They are a subset of the extractable profile, and the relationship between the two is the core of the assessment.",
        ],
      },
      {
        id: "method",
        heading: "Method capability comes first",
        body: [
          "A negative result is only meaningful if the method could have detected the compound at a relevant level. Sensitivity, selectivity and blank control determine whether an absence is real or an artefact of the analytical conditions.",
          "Extraction conditions also shape the answer. Too mild and a potential migrant is missed; too aggressive and the study generates a list of compounds that could never reach the patient. The design should reflect the material, the contact scenario and the toxicological threshold of concern.",
        ],
      },
      {
        id: "risk",
        heading: "From detection to risk",
        body: [
          "Once a compound is identified and quantified, the assessment turns to exposure. How much reaches the patient, over what duration, by what route? That value is compared with a toxicological reference point, with uncertainty factors where the data are incomplete.",
          "Only at that point can a finding be described as acceptable or not. A peak at part-per-billion in an extract is a data point; the same compound at a meaningful concentration in a chronically administered injectable is a different conversation.",
        ],
        list: [
          "Establish method sensitivity before interpreting a non-detect",
          "Match extraction conditions to the real contact scenario",
          "Quantify leachables in the product, not only in the extract",
          "Convert concentration into patient exposure before judging risk",
        ],
      },
      {
        id: "timing",
        heading: "When to run the study",
        body: [
          "Extractables work is most useful early, when materials can still be changed. Running it after a container closure system is locked in turns a design question into a remediation project.",
          "For combination products and packaging changes, the study should be planned alongside stability work so that timepoints and analytical methods align. The data are more convincing when they come from the same samples and the same schedule.",
        ],
      },
    ],
    takeaways: [
      "Extractables map potential migrants; leachables confirm what actually enters the product.",
      "Non-detects are only reassuring if the method was capable of finding the analyte.",
      "Risk requires exposure and toxicology, not detection alone.",
      "Plan E&L work before materials are locked in.",
    ],
    related: ["medical-device-biosafety", "analytical-chemistry-testing"],
  },
];
