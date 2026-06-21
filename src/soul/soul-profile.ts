import type { UserProfile } from "@/lib/types/app";
import type { BirthPlace } from "@/lib/types/onboarding";
import type {
  ActiveTopic,
  ConsultationMemory,
  ConsultationStage,
  EmotionState,
  RelationshipMemory,
  SessionSummary,
} from "@/lib/orchestration/types";
import { buildChartData, type SoulChartData } from "@/soul/chart-profile";
import { buildPreferences, type SoulPreferences } from "@/soul/preferences-profile";

export type SoulBasicInfo = {
  name: string;
  gender?: string;
  language: string;
  age?: number;
};

export type SoulBirthData = {
  dateOfBirth: string;
  timeOfBirth: string;
  birthPlace: BirthPlace;
};

export type SoulProfile = {
  basicInfo: SoulBasicInfo;
  birthData: SoulBirthData;
  chartData: SoulChartData;
  preferences: SoulPreferences;
};

export type UserContext = {
  soulProfile: SoulProfile;
  lifeProfile: import("@/soul/life-profile").LifeProfile;
  currentMemory: ConsultationMemory;
  activeTopic: ActiveTopic;
  emotion: EmotionState;
  consultationStage: ConsultationStage;
  chartContext: Record<string, unknown>;
  familyContext: import("@/soul/family-vault").FamilyVaultEntry[];
  sessionSummary?: SessionSummary;
};

export function computeAge(dateOfBirth: string, now = new Date()): number | undefined {
  const match = dateOfBirth.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return undefined;

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const birth = new Date(year, month, day);

  let age = now.getFullYear() - birth.getFullYear();
  const monthDiff = now.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birth.getDate())) {
    age -= 1;
  }

  return age >= 0 ? age : undefined;
}

export function buildSoulProfile(
  profile: UserProfile,
  extras?: Record<string, unknown>,
): SoulProfile {
  const language = profile.language ?? "en";
  const chart = profile.chartSummary;
  const extra = extras ?? {};

  return {
    basicInfo: {
      name: profile.name,
      gender: typeof extra.gender === "string" ? extra.gender : undefined,
      language,
      age: computeAge(profile.dateOfBirth),
    },
    birthData: {
      dateOfBirth: profile.dateOfBirth,
      timeOfBirth: profile.timeOfBirth,
      birthPlace: profile.birthPlace,
    },
    chartData: buildChartData(chart, extra),
    preferences: buildPreferences(profile.settings, language),
  };
}

export type { RelationshipMemory };
