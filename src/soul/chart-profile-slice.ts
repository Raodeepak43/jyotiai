import { buildChartContext } from "@/lib/ai/chart-context";
import type { UserProfile } from "@/lib/types/app";
import type { UserContext } from "@/soul/soul-profile";

export type ChartContextSlice = {
  d1: Record<string, unknown>;
  d9?: string;
  d10?: string;
  dashas?: string[];
  antardashas?: string[];
  transits?: string[];
  yogas?: string[];
  moonSign?: string;
  lagna?: string;
  nakshatra?: string;
};

export function buildChartContextSlice(
  profile: UserProfile | undefined,
  extras?: Record<string, unknown>,
): ChartContextSlice {
  const raw = buildChartContext(profile, extras) ?? {};
  const chart = profile?.chartSummary;

  return {
    d1: {
      lagna: stringFrom(raw.lagna) ?? chart?.lagna,
      moonSign: stringFrom(raw.moonSign) ?? chart?.moonSign,
      sunSign: stringFrom(raw.sunSign) ?? chart?.sunSign,
      nakshatra: stringFrom(raw.nakshatra) ?? chart?.nakshatra,
      birthPlace: stringFrom(raw.birthPlace) ?? chart?.birthPlace,
    },
    d9: typeof extras?.navamsa === "string" ? extras.navamsa : undefined,
    d10: typeof extras?.d10 === "string" ? extras.d10 : undefined,
    dashas: chart?.dashas ?? (chart?.currentDasha ? [chart.currentDasha] : undefined),
    antardashas: arrayFrom(extras?.antardashas),
    transits: arrayFrom(extras?.currentTransits),
    yogas: arrayFrom(extras?.yogas),
    moonSign: stringFrom(raw.moonSign) ?? chart?.moonSign,
    lagna: stringFrom(raw.lagna) ?? chart?.lagna,
    nakshatra: stringFrom(raw.nakshatra) ?? chart?.nakshatra,
  };
}

function stringFrom(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function arrayFrom(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const items = value.filter((item): item is string => typeof item === "string");
  return items.length ? items : undefined;
}

export type { UserContext };
