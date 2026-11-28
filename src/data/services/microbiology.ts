import type { Service } from "../service-types";

export const microbiology: Service = {
  slug: "microbiology-biotechnology",
  title: "Microbiology & Biotechnology",
  navShort: "Microbiology & Biotechnology",
  icon: "dna",
  image: "/images/microbiology.jpg",
  imageAlt: "Petri dishes with microbial colonies in a microbiology laboratory",
  tagline: "From microbial control to molecular insight",
  summary:
    "Microbiological testing, molecular biology and genetics research supporting product safety, strain development and biological evaluation.",
  metaTitle: "Microbiology & Biotechnology Services | Prescrivio Solutions",
  metaDescription:
    "Microbiological testing, microbiology research, gene cloning and expression, molecular diagnostics, genetics research, prebiotic and probiotic testing services.",
  keywords: [
    "microbiological testing services",
    "biotechnology research services",
    "gene cloning and expression",
    "molecular diagnostics",
    "probiotic testing",
    "prebiotic testing",
    "surface disinfectant testing",
  ],
  hero: {
    eyebrow: "Microbiology & biotechnology",
    headline: "Control the invisible.",
    accent: "Understand the biology.",
    intro:
      "Microbial testing, molecular biology and genetics capabilities that support contamination control, product claims and the development of biological products.",
    stats: [
      { value: "10", label: "Specialist service lines" },
      { value: "Culture", label: "And molecular methods" },
      { value: "Strain", label: "Cloning and expression" },
    ],
  },
  overview: [
    "Microorganisms decide whether a product is safe, stable and consistent. They also underpin much of modern biotechnology, from recombinant protein expression to molecular diagnostics and probiotic formulation. Our microbiology and biotechnology teams work across both sides of that divide.",
    "We support pharmaceutical, nutraceutical, cosmetic, food and industrial clients with testing and research — establishing microbial limits, investigating contamination, verifying antimicrobial performance, and developing the molecular tools needed to characterise strains and express target genes.",
  ],
  background: {
    heading: "Why microbial and molecular control matters",
    paragraphs: [
      "Microbial contamination can invalidate a batch, compromise a clinical study or create a consumer safety issue. Detection depends on method choice: a culture-based count answers a different question from a molecular identification, and neither substitutes for a well-designed sampling plan.",
      "At the molecular level, cloning and expression allow a gene of interest to be moved into a suitable host system and produced reproducibly. Molecular diagnostics then provide the specificity to detect a target organism or sequence against a complex background — the basis of both product testing and research applications.",
    ],
  },
  scope: [
    { name: "Microbiological testing", text: "Total viable counts, specified organism detection, bioburden and antimicrobial effectiveness assessment." },
    { name: "Microbiology research", text: "Investigative work on contamination, spoilage, antimicrobial activity and culture behaviour." },
    { name: "Gene cloning", text: "Construction of expression vectors and cloning of target sequences into appropriate host systems." },
    { name: "Gene expression", text: "Expression studies with analysis of yield, conditions and construct performance." },
    { name: "Molecular diagnostics", text: "Sequence-based detection and identification methods for target organisms and genetic markers." },
    { name: "Genetics research", text: "Genotypic characterisation, strain comparison and supporting molecular biology work." },
    { name: "Prebiotic testing", text: "Assessment of substrate utilisation and selective growth support for beneficial organisms." },
    { name: "Probiotic testing", text: "Viability, identity, stability and functional characterisation of probiotic strains." },
    { name: "Surface disinfectant testing", text: "Suspension and carrier-based evaluation of disinfectant performance against defined organisms." },
    { name: "Biological research and evaluation", text: "Applied studies spanning microbial physiology, interactions and product performance." },
  ],
  applications: [
    "Raw material and finished product microbial limits",
    "Contamination and spoilage investigations",
    "Probiotic identity, viability and stability",
    "Prebiotic selectivity and fermentation studies",
    "Disinfectant and sanitiser efficacy claims",
    "Recombinant protein and strain development",
  ],
  industries: ["Pharmaceutical", "Nutraceuticals", "Food & beverage", "Cosmetics", "Biotechnology", "Environmental"],
  deliverables: [
    "Sampling and test plan matched to the product",
    "Isolate identification and microbial counts",
    "Molecular characterisation and sequence data",
    "Cloning and expression construct records",
    "Efficacy or stability interpretation",
    "Technical report with methods and conclusions",
  ],
  capabilities: [
    { title: "Culture-based microbiology", text: "Enumeration, isolation and identification using established microbiological methods." },
    { title: "Molecular biology", text: "Cloning, expression and sequence-based identification for research and product applications." },
    { title: "Probiotic and prebiotic testing", text: "Strain identity, viability and substrate utilisation studies that support label and efficacy claims." },
    { title: "Antimicrobial performance", text: "Disinfectant and preservative efficacy testing against relevant challenge organisms." },
  ],
  faqs: [
    {
      q: "Can you identify an unknown contaminant?",
      a: "Yes. We combine cultural and molecular approaches to identify isolates, then interpret the result in the context of the manufacturing process so the finding can be acted on rather than simply recorded.",
    },
    {
      q: "Do you test both probiotic and prebiotic products?",
      a: "We test both, and often together: viability and identity for the probiotic component, substrate utilisation and selective growth for the prebiotic. Combination products are assessed as a system where the claim depends on the interaction.",
    },
    {
      q: "What is involved in gene cloning and expression?",
      a: "The work starts with the target sequence, host system and intended use. Construct design, cloning, verification and expression assessment are scoped as a sequence, with checkpoints so a non-productive construct is identified early.",
    },
    {
      q: "How are disinfectant claims evaluated?",
      a: "Performance is assessed against defined organisms under specified contact conditions. Test design, neutralisation and organic challenge are agreed in advance, because small changes in method materially change the result.",
    },
  ],
  related: ["nutraceuticals-supplements", "analytical-chemistry-testing", "pharmaceutical-development"],
};
