import type { Service } from "./service-types";
import { preclinical } from "./services/preclinical";
import { pharmacology } from "./services/pharmacology";
import { microbiology } from "./services/microbiology";
import { analytical } from "./services/analytical";
import { pharmaceutical } from "./services/pharmaceutical";
import { nutraceuticals } from "./services/nutraceuticals";
import { medicalDevice } from "./services/medical-device";
import { cosmetics } from "./services/cosmetics";

export type { Service } from "./service-types";

export const services: Service[] = [
  preclinical,
  pharmacology,
  pharmaceutical,
  analytical,
  microbiology,
  nutraceuticals,
  medicalDevice,
  cosmetics,
];

export function getService(slug: string): Service | undefined {
  return services.find((s) => s.slug === slug);
}

export function serviceBySlug(slug: string): Service {
  const found = getService(slug);
  if (!found) throw new Error(`Unknown service: ${slug}`);
  return found;
}
