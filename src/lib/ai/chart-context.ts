import type { ChartSummary, UserProfile } from "@/lib/types/app";

type ProfileSlice = Pick<
  UserProfile,
  "name" | "dateOfBirth" | "timeOfBirth" | "birthPlace" | "chartSummary"
>;

export function buildChartContext(
  profile?: ProfileSlice | null,
  extra?: Record<string, unknown>,
): Record<string, unknown> | undefined {
  const context: Record<string, unknown> = { ...extra };

  if (profile) {
    context.name = profile.name;
    context.dateOfBirth = profile.dateOfBirth;
    context.timeOfBirth = profile.timeOfBirth;
    context.birthPlace = profile.birthPlace.label;

    if (profile.chartSummary) {
      context.lagna = profile.chartSummary.lagna;
      context.moonSign = profile.chartSummary.moonSign;
      if (profile.chartSummary.status) {
        context.chartStatus = profile.chartSummary.status;
      }
      if (profile.chartSummary.sunSign) {
        context.sunSign = profile.chartSummary.sunSign;
      }
      if (profile.chartSummary.nakshatra) {
        context.nakshatra = profile.chartSummary.nakshatra;
      }
      if (profile.chartSummary.currentDasha) {
        context.currentDasha = profile.chartSummary.currentDasha;
      }
      if (profile.chartSummary.dashas?.length) {
        context.dashas = profile.chartSummary.dashas;
      }
    }
  }

  if (extra?.sunSign) context.sunSign = extra.sunSign;
  if (extra?.nakshatra) context.nakshatra = extra.nakshatra;
  if (extra?.currentDasha) context.currentDasha = extra.currentDasha;
  if (Array.isArray(extra?.dashas)) context.dashas = extra.dashas;

  const keys = Object.keys(context).filter(
    (key) => context[key] !== undefined && context[key] !== null,
  );

  return keys.length > 0 ? context : undefined;
}

export function mergeChartContext(
  profile?: ProfileSlice | null,
  fromClient?: ChartSummary | Record<string, unknown>,
): Record<string, unknown> | undefined {
  return buildChartContext(profile, fromClient as Record<string, unknown>);
}
