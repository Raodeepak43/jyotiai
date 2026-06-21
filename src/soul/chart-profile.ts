import type { ChartSummary } from "@/lib/types/app";
import type { SoulProfile } from "@/soul/soul-profile";

export type SoulChartData = {
  lagna?: string;
  moonSign?: string;
  sunSign?: string;
  birthPlaceLabel?: string;
  status?: ChartSummary["status"];
  dashas?: string[];
  antardashas?: string[];
  yogas?: string[];
  navamsa?: string;
  planetaryStrengths?: string[];
  currentTransits?: string[];
};

export function buildChartData(
  chart: ChartSummary | undefined,
  extra: Record<string, unknown>,
): SoulChartData {
  return {
    lagna: chart?.lagna ?? (typeof extra.lagna === "string" ? extra.lagna : undefined),
    moonSign:
      chart?.moonSign ??
      (typeof extra.moonSign === "string" ? extra.moonSign : undefined),
    sunSign:
      chart?.sunSign ?? (typeof extra.sunSign === "string" ? extra.sunSign : undefined),
    birthPlaceLabel: chart?.birthPlace,
    status: chart?.status,
    dashas:
      chart?.dashas ??
      (chart?.currentDasha ? [chart.currentDasha] : arrayFromExtra(extra.dashas)),
    antardashas: arrayFromExtra(extra.antardashas),
    yogas: arrayFromExtra(extra.yogas),
    navamsa: typeof extra.navamsa === "string" ? extra.navamsa : undefined,
    planetaryStrengths: arrayFromExtra(extra.planetaryStrengths),
    currentTransits: arrayFromExtra(extra.currentTransits),
  };
}

export function soulProfileToChartContext(
  soul: SoulProfile,
  extra?: Record<string, unknown>,
): Record<string, unknown> {
  const context: Record<string, unknown> = {
    name: soul.basicInfo.name,
    dateOfBirth: soul.birthData.dateOfBirth,
    timeOfBirth: soul.birthData.timeOfBirth,
    birthPlace: soul.birthData.birthPlace.label,
    language: soul.basicInfo.language,
    ...extra,
  };

  if (soul.basicInfo.age !== undefined) context.age = soul.basicInfo.age;
  if (soul.chartData.lagna) context.lagna = soul.chartData.lagna;
  if (soul.chartData.moonSign) context.moonSign = soul.chartData.moonSign;
  if (soul.chartData.sunSign) context.sunSign = soul.chartData.sunSign;
  if (soul.chartData.status) context.chartStatus = soul.chartData.status;
  if (soul.chartData.dashas?.length) context.dashas = soul.chartData.dashas;
  if (soul.chartData.navamsa) context.navamsa = soul.chartData.navamsa;
  if (soul.chartData.currentTransits?.length) {
    context.currentTransits = soul.chartData.currentTransits;
  }

  return context;
}

function arrayFromExtra(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const items = value.filter((item): item is string => typeof item === "string");
  return items.length ? items : undefined;
}
