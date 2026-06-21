import { buildChartContext } from "@/lib/ai/chart-context";
import type { FamilyChart, UserProfile } from "@/lib/types/app";
import type { OrchestrationState } from "@/lib/orchestration/types";
import { buildChartContextSlice } from "@/soul/chart-profile-slice";
import { buildFamilyVault, familyVaultPromptBlock } from "@/soul/family-vault";
import { mergeLifeProfileFromState, type LifeProfile } from "@/soul/life-profile";
import {
  buildNumerologyProfile,
  numerologyContextPromptBlock,
} from "@/soul/numerology-profile";
import { soulProfileToChartContext } from "@/soul/chart-profile";
import { attachSessionMemory } from "@/soul/session-memory";
import { buildSoulProfile, type SoulProfile, type UserContext } from "@/soul/soul-profile";
import {
  buildTarotProfile,
  tarotContextPromptBlock,
} from "@/soul/tarot-profile";
import {
  inferRelationshipState,
  relationshipStatePromptLine,
} from "@/soul/relationship-state";

export const SOUL_PROFILE_GUARDRAILS = `
Soul Profile — you already know this user. Behave like an astrologer who has known them for years.

NEVER ask again for:
Name, gender, age, language, birth date, birth time, birth place, Moon sign, Lagna, dasha, navamsa, yogas, tarot cards already on file, or partner name if listed.

Only ask about what is UNKNOWN — the current situation, timeline, feelings, or choices they have not shared.
`.trim();

export function buildUserContext(options: {
  profile: UserProfile;
  state: OrchestrationState;
  chartExtras?: Record<string, unknown>;
  familyCharts?: FamilyChart[];
  storedLifeProfile?: LifeProfile;
  storedSoulExtras?: Record<string, unknown>;
}): UserContext {
  const soulProfile = buildSoulProfile(options.profile, options.storedSoulExtras);
  const lifeProfile = mergeLifeProfileFromState(
    options.storedLifeProfile,
    options.state,
  );
  const session = attachSessionMemory(options.state);

  return {
    soulProfile,
    lifeProfile,
    ...session,
    chartContext: soulProfileToChartContext(soulProfile, options.chartExtras),
    familyContext: buildFamilyVault(options.familyCharts ?? []),
  };
}

export function mergeChartContextIntoUserContext(
  userContext: UserContext,
  profile: UserProfile | undefined,
  extras?: Record<string, unknown>,
): UserContext {
  const slice = buildChartContextSlice(profile, extras ?? userContext.chartContext);
  return {
    ...userContext,
    chartContext: {
      ...userContext.chartContext,
      ...slice.d1,
      navamsa: slice.d9,
      d10: slice.d10,
      dashas: slice.dashas,
      antardashas: slice.antardashas,
      currentTransits: slice.transits,
      yogas: slice.yogas,
    },
  };
}

export function buildSoulProfilePromptBlock(context: UserContext): string {
  const { soulProfile: soul, lifeProfile: life, familyContext, chartContext } = context;
  const memory = context.currentMemory;
  const lines: string[] = [
    SOUL_PROFILE_GUARDRAILS,
    "",
    "=== SOUL PROFILE (permanent — already known) ===",
    `Name: ${soul.basicInfo.name}`,
    `Language: ${soul.basicInfo.language}`,
  ];

  if (soul.basicInfo.age !== undefined) {
    lines.push(`Age: ${soul.basicInfo.age}`);
  }
  if (soul.basicInfo.gender) {
    lines.push(`Gender: ${soul.basicInfo.gender}`);
  }

  lines.push(
    `Birth: ${soul.birthData.dateOfBirth} at ${soul.birthData.timeOfBirth}, ${soul.birthData.birthPlace.label}`,
  );

  lines.push("", "=== KUNDLI & CHART DATA (internal — do not recite unless stage allows) ===");

  const d1: string[] = [];
  if (soul.chartData.lagna) d1.push(`Lagna ${soul.chartData.lagna}`);
  if (soul.chartData.moonSign) d1.push(`Moon ${soul.chartData.moonSign}`);
  if (soul.chartData.sunSign) d1.push(`Sun ${soul.chartData.sunSign}`);
  if (typeof chartContext.nakshatra === "string") {
    d1.push(`Nakshatra ${chartContext.nakshatra}`);
  }
  if (d1.length) lines.push(`D1 (Rashi): ${d1.join("; ")}`);

  if (soul.chartData.navamsa) {
    lines.push(`D9 (Navamsa): ${soul.chartData.navamsa}`);
  }
  if (soul.chartData.dashas?.length) {
    lines.push(`Dashas: ${soul.chartData.dashas.join(" → ")}`);
  }
  if (soul.chartData.antardashas?.length) {
    lines.push(`Antardashas: ${soul.chartData.antardashas.join(", ")}`);
  }
  if (soul.chartData.yogas?.length) {
    lines.push(`Yogas: ${soul.chartData.yogas.join(", ")}`);
  }
  if (soul.chartData.currentTransits?.length) {
    lines.push(`Transits: ${soul.chartData.currentTransits.join(", ")}`);
  }

  const tarot = buildTarotProfile(chartContext);
  const numerology = buildNumerologyProfile(chartContext);
  const tarotBlock = tarotContextPromptBlock(tarot);
  const numerologyBlock = numerologyContextPromptBlock(numerology);
  if (tarotBlock) lines.push("", tarotBlock);
  if (numerologyBlock) lines.push("", numerologyBlock);

  const lifeParts: string[] = [];
  if (life.relationship?.status) lifeParts.push(`Status: ${life.relationship.status}`);
  if (life.relationship?.partnerName) {
    lifeParts.push(`Partner: ${life.relationship.partnerName}`);
  }
  if (life.relationship?.duration) {
    lifeParts.push(`Duration: ${life.relationship.duration}`);
  }
  if (life.children) lifeParts.push(`Children: ${life.children}`);
  if (life.career) lifeParts.push(`Career: ${life.career}`);
  if (life.business) lifeParts.push(`Business: ${life.business}`);
  if (lifeParts.length) {
    lines.push("", "=== LIFE PROFILE ===");
    lines.push(lifeParts.join("; "));
  }

  const relationshipState = inferRelationshipState({
    lifeStatus: life.relationship?.status,
    memoryStatus: memory.partnerName ? "in a relationship" : undefined,
    message: memory.currentProblem,
  });
  lines.push("", relationshipStatePromptLine(relationshipState));

  const familyBlock = familyVaultPromptBlock(familyContext);
  if (familyBlock) lines.push("", familyBlock);

  lines.push("", "=== SESSION MEMORY (this conversation) ===");
  lines.push(`Stage: ${context.consultationStage}`);
  lines.push(`Active topic: ${context.activeTopic}`);
  lines.push(`Emotional read: ${context.emotion}`);

  if (memory.currentProblem) {
    lines.push(`Current concern: ${memory.currentProblem}`);
  }
  if (memory.partnerName) lines.push(`Partner mentioned: ${memory.partnerName}`);
  if (memory.relationshipDuration) {
    lines.push(`Duration noted: ${memory.relationshipDuration}`);
  }
  if (memory.importantEvents.length) {
    lines.push(`Events: ${memory.importantEvents.join("; ")}`);
  }
  if (memory.answeredQuestions.length) {
    lines.push(
      `Already asked — do NOT repeat: ${memory.answeredQuestions.slice(-3).join("; ")}`,
    );
  }

  if (context.sessionSummary?.problem) {
    lines.push("", "=== PREVIOUS SESSION ===");
    lines.push(`Last concern: ${context.sessionSummary.problem}`);
    if (context.sessionSummary.nextQuestion) {
      lines.push(`Follow-up thread: ${context.sessionSummary.nextQuestion}`);
    }
  }

  lines.push(
    "",
    "You know all of the above. Use it naturally. Never ask for it again. One chart factor max when stage allows.",
  );

  return lines.join("\n");
}

export function buildKnownUserGreeting(context: UserContext): string {
  const name = context.soulProfile.basicInfo.name.split(" ")[0];
  return `You already know ${name}'s kundli, dasha, and history from Soul Profile. Speak as a familiar astrologer — never ask for birth details, name, or chart basics again.`;
}

export function assembleConsultationContextBlock(
  userContext: UserContext,
  profile?: UserProfile,
  extras?: Record<string, unknown>,
): string {
  const soulBlock = buildSoulProfilePromptBlock(userContext);
  const chartSlice = buildChartContextSlice(profile, extras ?? userContext.chartContext);
  const tarot = buildTarotProfile(extras ?? userContext.chartContext);
  const numerology = buildNumerologyProfile(extras ?? userContext.chartContext);

  const chartLines = [
    chartSlice.lagna ? `Lagna ${chartSlice.lagna}` : undefined,
    chartSlice.moonSign ? `Moon ${chartSlice.moonSign}` : undefined,
    chartSlice.d9 ? `D9 ${chartSlice.d9}` : undefined,
    chartSlice.d10 ? `D10 ${chartSlice.d10}` : undefined,
    chartSlice.dashas?.length ? `Dashas: ${chartSlice.dashas.join(" → ")}` : undefined,
  ].filter(Boolean);

  const blocks = [
    soulBlock,
    chartLines.length ? `Chart slice:\n${chartLines.join("; ")}` : undefined,
    tarotContextPromptBlock(tarot),
    numerologyContextPromptBlock(numerology),
    familyVaultPromptBlock(userContext.familyContext),
  ].filter(Boolean);

  return blocks.join("\n\n");
}

export function lifeProfileToFirestore(life: LifeProfile): Record<string, unknown> {
  return JSON.parse(JSON.stringify(life)) as Record<string, unknown>;
}

export function soulProfileSnapshotToFirestore(
  soul: SoulProfile,
): Record<string, unknown> {
  return {
    basicInfo: soul.basicInfo,
    birthData: {
      dateOfBirth: soul.birthData.dateOfBirth,
      timeOfBirth: soul.birthData.timeOfBirth,
      birthPlace: soul.birthData.birthPlace,
    },
    chartData: soul.chartData,
    preferences: soul.preferences,
    updatedAt: new Date().toISOString(),
  };
}

export function buildChartContextForProfile(
  profile: UserProfile | undefined,
  extras?: Record<string, unknown>,
): Record<string, unknown> | undefined {
  return buildChartContext(profile, extras);
}
