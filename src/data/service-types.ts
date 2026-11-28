import type { IconName } from "../lib/icons";

export interface Service {
  slug: string;
  title: string;
  navShort: string;
  icon: IconName;
  image: string;
  imageAlt: string;
  tagline: string;
  summary: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  hero: {
    eyebrow: string;
    headline: string;
    accent: string;
    intro: string;
    stats: { value: string; label: string }[];
  };
  overview: string[];
  background: { heading: string; paragraphs: string[] };
  scope: { name: string; text: string }[];
  applications: string[];
  industries: string[];
  deliverables: string[];
  capabilities: { title: string; text: string }[];
  faqs: { q: string; a: string }[];
  related: string[];
}
