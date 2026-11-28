import type { Service } from "../service-types";

export const cosmetics: Service = {
  slug: "cosmetics-personal-care",
  title: "Cosmetics & Personal Care",
  navShort: "Cosmetics & Personal Care",
  icon: "sparkle",
  image: "/images/team-laboratory.jpg",
  imageAlt: "Scientific team reviewing formulation data in a modern laboratory",
  tagline: "Formulation, safety and performance in one programme",
  summary:
    "Cosmetic research and development, formulation studies, product evaluation and the safety and analytical testing that support a launch.",
  metaTitle: "Cosmetic Research, Formulation & Testing Services | Prescrivio",
  metaDescription:
    "Cosmetic research and development, cosmetic formulation studies, product evaluation, safety assessment and analytical testing for personal care brands.",
  keywords: [
    "cosmetic research and development",
    "cosmetic formulation development",
    "cosmetic product testing",
    "personal care product evaluation",
    "cosmetic safety assessment",
  ],
  hero: {
    eyebrow: "Cosmetics & personal care",
    headline: "A formulation that performs.",
    accent: "A file that supports it.",
    intro:
      "Cosmetic R&D, formulation development and product evaluation — with the analytical and safety work that turns a promising texture into a launchable product.",
    stats: [
      { value: "Formulation", label: "Texture and stability" },
      { value: "Safety", label: "Ingredient and product" },
      { value: "Performance", label: "Measured, not assumed" },
    ],
  },
  overview: [
    "Cosmetic development is a balance of sensory experience, stability and safety. A cream that feels right but separates in three months is not a product; neither is a stable formula that fails its safety assessment.",
    "We support brands, formulators and manufacturers with cosmetic research, formulation studies, product evaluation and the analytical and biological testing needed to support the finished product.",
  ],
  background: {
    heading: "Where cosmetic science gets difficult",
    paragraphs: [
      "Emulsions are thermodynamically unstable systems held together by formulation skill. Preservative systems must control microbial growth without irritating the skin. Actives must remain available at the interface rather than partitioning into the packaging. Each of these is a measurable property, not a matter of opinion.",
      "Safety assessment considers ingredient toxicology, concentration, contact area and product type. Analytical testing then confirms identity, purity and stability, while product evaluation establishes whether the claimed performance is observable under defined conditions.",
    ],
  },
  scope: [
    { name: "Cosmetic research and development", text: "Ingredient evaluation, concept development and technical support for new cosmetic products." },
    { name: "Cosmetic formulation studies", text: "Emulsion, gel, serum and surfactant system development with stability and compatibility assessment." },
    { name: "Product evaluation", text: "Performance and sensory-related testing under defined, repeatable conditions." },
    { name: "Safety and analytical testing", text: "Preservative efficacy, microbial limits, stability and ingredient-related analytical work." },
  ],
  applications: [
    "New product formulation and feasibility",
    "Preservative system selection",
    "Stability and packaging compatibility",
    "Claim support for product performance",
    "Ingredient substitution and reformulation",
    "Scale-up and manufacturing support",
  ],
  industries: ["Cosmetics", "Personal care", "Nutraceuticals", "Pharmaceutical", "Chemicals"],
  deliverables: [
    "Formulation development report",
    "Stability and compatibility data",
    "Preservative efficacy results",
    "Product evaluation findings",
    "Safety assessment input",
    "Specification and manufacturing recommendations",
  ],
  capabilities: [
    { title: "Formulation development", text: "Emulsion and surfactant systems developed for stability, feel and manufacturability." },
    { title: "Preservative efficacy", text: "Challenge testing that demonstrates the system controls microbial growth in the product as used." },
    { title: "Stability assessment", text: "Accelerated and real-time evaluation, including packaging interaction." },
    { title: "Performance evaluation", text: "Defined methods that make product claims measurable and repeatable." },
  ],
  faqs: [
    {
      q: "Do you develop the formula or only test it?",
      a: "Both. Some clients bring a formula for evaluation and refinement; others start from a product concept. In either case, formulation and testing are planned together so the results support the intended claim.",
    },
    {
      q: "How is preservative efficacy assessed?",
      a: "The product is challenged with defined organisms and sampled over time to show whether growth is controlled. The result depends on the product matrix, so the test is run on the finished formulation rather than a model system.",
    },
    {
      q: "Can you evaluate stability in the final packaging?",
      a: "Yes, and it is usually the more informative approach. Interactions between product and packaging are a common cause of late-stage problems, so compatibility is assessed alongside bulk stability.",
    },
    {
      q: "What safety documentation can you provide?",
      a: "We provide the toxicological and analytical inputs needed for a cosmetic safety assessment, with assumptions and data gaps stated. The final safety assessment is completed by a suitably qualified assessor for the intended market.",
    },
  ],
  related: ["analytical-chemistry-testing", "microbiology-biotechnology", "nutraceuticals-supplements"],
};
