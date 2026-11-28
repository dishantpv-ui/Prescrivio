import type { Article } from "./insights-types";
import { partOne } from "./insights-part1";
import { partTwo } from "./insights-part2";

export type { Article } from "./insights-types";

export const articles: Article[] = [...partOne, ...partTwo].sort(
  (a, b) => new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime()
);

export const categories = [
  "All",
  "Preclinical Research",
  "Toxicology",
  "DMPK & PK/PD",
  "Biotechnology",
  "Analytical Chemistry",
  "Medical Device",
  "Nutraceutical Research",
];

export function getArticle(slug: string): Article | undefined {
  return articles.find((a) => a.slug === slug);
}
