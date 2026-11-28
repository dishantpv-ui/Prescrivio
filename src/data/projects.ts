export interface Project {
  slug: string;
  title: string;
  sector: string;
  service: string;
  image: string;
  imageAlt: string;
  summary: string;
  background: string;
  requirement: string;
  challenge: string;
  scope: string[];
  approach: string[];
  outcome: string[];
  facts: { label: string; value: string }[];
  tags: string[];
}

/**
 * All case studies are anonymised. Client names, compounds and proprietary
 * detail are omitted unless written permission has been provided.
 */
export const projects: Project[] = [
  {
    slug: "preclinical-safety-oncology-candidate",
    title: "Preclinical safety package for a novel oncology candidate",
    sector: "Biotechnology",
    service: "Preclinical Research & Toxicology",
    image: "/images/preclinical-toxicology.jpg",
    imageAlt: "Cell culture plates being prepared for preclinical testing",
    summary:
      "A staged toxicology programme that took an early-stage candidate from exploratory screens to a defensible safety package ahead of clinical planning.",
    background:
      "An early-stage oncology company had generated promising in-vitro activity but limited safety data. With a development milestone approaching, the team needed to understand whether the candidate justified the cost of formal preclinical work.",
    requirement:
      "Establish a safety profile quickly enough to support a go/no-go decision, then expand into a package suitable for onward clinical planning without repeating work already completed.",
    challenge:
      "The available compound was limited, the intended route was not yet fixed, and the client needed interpretable results rather than a long test list. Study sequencing had to protect the most decision-critical data if material ran short.",
    scope: [
      "In-vitro cytotoxicity and mechanistic screening",
      "Dose-range finding in a relevant model",
      "Repeat-dose tolerability assessment",
      "Histopathological review and interpretation",
      "Integrated toxicological summary",
    ],
    approach: [
      "A design workshop fixed the decision each stage had to support and ranked the studies accordingly.",
      "In-vitro work ran first to characterise the concentration–response relationship and guide in-vivo dose selection.",
      "In-vivo studies used a staggered design so early tolerability data could inform later dose groups.",
      "Findings were reviewed with the client at each milestone, with the final package written for a non-specialist investor audience as well as technical reviewers.",
    ],
    outcome: [
      "A clear safety profile supported progression of the candidate.",
      "The dose-ranging data reduced the number of animals required in the confirmatory stage.",
      "The client received a documented package that could be shared with partners under confidentiality.",
    ],
    facts: [
      { label: "Sector", value: "Oncology biotechnology" },
      { label: "Engagement", value: "Staged preclinical programme" },
      { label: "Focus", value: "Safety and decision support" },
    ],
    tags: ["preclinical", "toxicology", "biotech"],
  },
  {
    slug: "paediatric-suspension-reformulation",
    title: "Reformulating a paediatric suspension after a stability failure",
    sector: "Pharmaceutical",
    service: "Pharmaceutical Development",
    image: "/images/formulation.jpg",
    imageAlt: "Formulation development equipment in a pharmaceutical laboratory",
    summary:
      "A suspended formulation failed on settling behaviour during stability. Reformulation and analytical work restored a stable product without changing the dosing regimen.",
    background:
      "A mid-sized pharmaceutical manufacturer had developed a paediatric oral suspension. During accelerated stability, the product showed irreversible settling and a drift in assay uniformity.",
    requirement:
      "Identify the cause, reformulate to restore homogeneity and stability, and demonstrate equivalence of the new formulation to the existing dosing approach.",
    challenge:
      "The active ingredient was poorly soluble and sensitive to pH. Changing the suspending system risked altering the release profile, while the timeline to batch manufacture was fixed.",
    scope: [
      "Pre-formulation and excipient compatibility review",
      "Suspending agent screening",
      "Accelerated and real-time stability testing",
      "Assay, uniformity and redispersion testing",
      "Trial batch manufacture of the selected formulation",
    ],
    approach: [
      "Sediment characterisation distinguished reversible settling from crystal growth.",
      "A structured excipient screen tested suspending and wetting systems against redispersion and uniformity.",
      "The two strongest candidates went into accelerated stability with packaging included.",
      "The selected formulation was manufactured as a trial batch and tested against the original specification.",
    ],
    outcome: [
      "The reformulated suspension met uniformity and redispersion criteria through the accelerated period.",
      "Assay drift was traced to a pH-dependent degradation pathway and controlled through buffer selection.",
      "The client received a formulation report and trial batch documentation for onward scale-up.",
    ],
    facts: [
      { label: "Sector", value: "Generic pharmaceuticals" },
      { label: "Engagement", value: "Reformulation and trial batch" },
      { label: "Focus", value: "Stability and uniformity" },
    ],
    tags: ["pharmaceutical", "formulation", "analytical"],
  },
  {
    slug: "prefilled-syringe-leachables",
    title: "Leachables investigation for a pre-filled syringe system",
    sector: "Medical devices",
    service: "Analytical Chemistry & Testing",
    image: "/images/analytical-chemistry.jpg",
    imageAlt: "Analytical instruments used for extractables and leachables testing",
    summary:
      "An unexplained peak in a stability chromatogram led to a targeted extractables and leachables study linking the signal to a container closure component.",
    background:
      "During routine stability testing, a biologic presented an unidentified peak that increased over time. The product was supplied in a pre-filled syringe, and the source was not clear.",
    requirement:
      "Determine whether the peak originated from the container closure system, identify the compound, and assess whether the observed level was toxicologically meaningful.",
    challenge:
      "The analyte was present at trace level in a protein-rich matrix, and the syringe comprised several materials. Distinguishing a packaging-derived compound from a product degradation product required both analytical separation and controlled extraction.",
    scope: [
      "Controlled extraction of syringe components",
      "Method development for trace-level detection",
      "Structural identification of the unknown peak",
      "Targeted leachables analysis across stability timepoints",
      "Toxicological risk assessment of the finding",
    ],
    approach: [
      "Components were extracted separately under exaggerated conditions to map potential migrants.",
      "The resulting fingerprint was compared with the unknown peak in the product chromatogram.",
      "A targeted method was developed and applied across retained stability samples.",
      "The identified compound was evaluated against exposure and toxicological reference data.",
    ],
    outcome: [
      "The peak was attributed to a specific elastomeric component rather than product degradation.",
      "The exposure assessment showed the level was below the relevant threshold, with assumptions documented.",
      "The client changed supplier qualification criteria and retained the analytical method for incoming checks.",
    ],
    facts: [
      { label: "Sector", value: "Biologic combination product" },
      { label: "Engagement", value: "Investigative E&L study" },
      { label: "Focus", value: "Container closure safety" },
    ],
    tags: ["device", "analytical", "leachables"],
  },
  {
    slug: "probiotic-shelf-life",
    title: "Twenty-four month probiotic stability and identity programme",
    sector: "Nutraceuticals",
    service: "Nutraceuticals & Dietary Supplements",
    image: "/images/nutraceutical.jpg",
    imageAlt: "Probiotic capsules and supplement packaging",
    summary:
      "A multi-strain probiotic claim was at risk from inconsistent viability data. A controlled stability and identity programme established what the product could credibly claim.",
    background:
      "A supplement brand was preparing to launch a multi-strain probiotic. Early viability results varied between batches, and the label claim had been set without a formal stability basis.",
    requirement:
      "Establish a defensible shelf-life claim, confirm that the strains present matched the label, and identify which formulation variables influenced viability.",
    challenge:
      "Different strains behaved differently under the same storage conditions, and the combination product included a prebiotic component that could support growth of unintended organisms.",
    scope: [
      "Strain identity confirmation",
      "Viability testing at defined storage conditions",
      "Water activity and packaging comparison",
      "Prebiotic substrate utilisation assessment",
      "Twenty-four month stability programme",
    ],
    approach: [
      "Identity was confirmed molecularly before any viability data were accepted.",
      "Three packaging formats were compared under accelerated and real-time conditions.",
      "Viability curves were modelled to identify the strain most sensitive to storage.",
      "The prebiotic component was assessed for selectivity against the target strains.",
    ],
    outcome: [
      "A shelf-life claim was set from measured data rather than assumption.",
      "Packaging was changed to a format that reduced moisture ingress.",
      "Label strain composition was corrected where identity results differed from the original specification.",
    ],
    facts: [
      { label: "Sector", value: "Probiotic supplements" },
      { label: "Engagement", value: "24-month stability programme" },
      { label: "Focus", value: "Viability and identity" },
    ],
    tags: ["nutraceutical", "microbiology", "stability"],
  },
  {
    slug: "analytical-method-transfer",
    title: "Transferring a tablet portfolio to a single analytical platform",
    sector: "Pharmaceutical",
    service: "Analytical Chemistry & Testing",
    image: "/images/hero-laboratory.jpg",
    imageAlt: "Analytical laboratory with scientists working at benches",
    summary:
      "A portfolio of tablet products was consolidated onto one analytical platform, cutting release testing time while preserving method performance.",
    background:
      "A manufacturer had accumulated methods across several sites and instruments. Release testing required repeated transfers, and results were not always comparable between laboratories.",
    requirement:
      "Transfer the portfolio onto a common platform, demonstrate equivalent performance, and leave the receiving team with documentation they could run independently.",
    challenge:
      "Legacy methods varied in column chemistry, mobile phase and sample preparation. Harmonising them without changing the validated performance of individual products required product-by-product assessment.",
    scope: [
      "Method review and gap assessment across the portfolio",
      "Transfer protocol and acceptance criteria",
      "Comparative testing on donor and receiving systems",
      "Documentation and analyst training support",
      "Post-transfer performance monitoring",
    ],
    approach: [
      "Each product was assessed for method robustness and critical parameters.",
      "A transfer protocol defined acceptance criteria before any comparative runs.",
      "Where methods could be harmonised, the change was justified by data; where they could not, the original method was retained.",
      "Analysts ran the transferred methods alongside the project team before sign-off.",
    ],
    outcome: [
      "The majority of products moved to a single platform with documented equivalence.",
      "Release testing turnaround improved by removing duplicate transfers.",
      "The receiving laboratory held a complete method package and trained analysts.",
    ],
    facts: [
      { label: "Sector", value: "Oral solid dosage" },
      { label: "Engagement", value: "Portfolio method transfer" },
      { label: "Focus", value: "Comparability and documentation" },
    ],
    tags: ["pharmaceutical", "analytical", "transfer"],
  },
  {
    slug: "botanical-extract-standardisation",
    title: "Standardising a botanical extract for a functional claim",
    sector: "Nutraceuticals",
    service: "Nutraceuticals & Dietary Supplements",
    image: "/images/research-development.jpg",
    imageAlt: "Researcher examining botanical extract data",
    summary:
      "Inconsistent extract composition undermined efficacy results. Characterisation and a defined specification produced a reproducible material and a study that could be interpreted.",
    background:
      "A botanical ingredient supplier had run efficacy studies on several extract lots with conflicting results. The material was described by plant source but not by a quantitative marker specification.",
    requirement:
      "Establish a specification that predicted biological performance, then re-run efficacy work on material that met it.",
    challenge:
      "The active constituents were not fully known, and the extraction process varied between suppliers. A specification had to be practical to measure at incoming goods while still meaningful biologically.",
    scope: [
      "Comparative compositional profiling of extract lots",
      "Marker selection and analytical method development",
      "In-vitro efficacy testing against characterised material",
      "Specification setting and supplier criteria",
    ],
    approach: [
      "Lots were profiled chromatographically and grouped by composition rather than supplier.",
      "Markers were selected for correlation with the observed biological response, not merely abundance.",
      "Efficacy testing used material from a single characterised lot to remove variability.",
      "A specification was set with an incoming-goods method the supplier could run.",
    ],
    outcome: [
      "A measurable specification distinguished material that performed from material that did not.",
      "Efficacy results became reproducible across repeat testing.",
      "The client adopted the specification in supplier agreements and product documentation.",
    ],
    facts: [
      { label: "Sector", value: "Botanical ingredients" },
      { label: "Engagement", value: "Characterisation and efficacy" },
      { label: "Focus", value: "Reproducibility" },
    ],
    tags: ["nutraceutical", "analytical", "botanical"],
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
