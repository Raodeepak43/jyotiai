/**
 * Soul Engine — owns permanent user identity and context assembly.
 * Sits above Orchestration. Does not call Claude or Dograh.
 */
import type { FamilyChart, UserProfile } from "@/lib/types/app";
import type { OrchestrationState, SessionSummary } from "@/lib/orchestration/types";
import type { LifeProfile } from "@/soul/life-profile";
import { getRelationshipKnownFacts } from "@/soul/relationship-profile";
import { buildSessionSummary } from "@/soul/session-summary";
import type { UserContext } from "@/soul/soul-profile";
import {
  buildUserContext,
  mergeChartContextIntoUserContext,
} from "@/soul/user-context-builder";

export type SoulContextInput = {
  profile: UserProfile;
  state: OrchestrationState;
  chartExtras?: Record<string, unknown>;
  familyCharts?: FamilyChart[];
  storedLifeProfile?: LifeProfile;
  storedSoulExtras?: Record<string, unknown>;
};

export function buildSoulContext(input: SoulContextInput): UserContext {
  let context = buildUserContext(input);

  if (input.chartExtras || input.profile) {
    context = mergeChartContextIntoUserContext(
      context,
      input.profile,
      input.chartExtras,
    );
  }

  return context;
}

export function updateSessionAfterTurn(
  state: OrchestrationState,
  lastReply: string,
): SessionSummary {
  return buildSessionSummary(state, lastReply);
}

export function getKnownFacts(context: UserContext): Set<string> {
  const known = new Set<string>([
    "name",
    "language",
    "dateOfBirth",
    "birthTime",
    "birthPlace",
  ]);

  const { soul } = { soul: context.soulProfile };

  if (soul.basicInfo.gender) known.add("gender");
  if (soul.basicInfo.age !== undefined) known.add("age");
  if (soul.chartData.lagna) known.add("lagna");
  if (soul.chartData.moonSign) known.add("moonSign");
  if (soul.chartData.sunSign) known.add("sunSign");
  if (soul.chartData.dashas?.length) known.add("dasha");
  if (soul.chartData.navamsa) known.add("navamsa");

  for (const fact of getRelationshipKnownFacts(context)) {
    known.add(fact);
  }

  return known;
}
