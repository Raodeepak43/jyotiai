import type { UserProfile } from "@/lib/types/app";

export function getQuestionsRemaining(_profile: UserProfile | null): number {
  return Infinity;
}

export function canAskQuestion(_profile: UserProfile | null): boolean {
  return true;
}

export function formatQuestionsRemaining(
  _profile: UserProfile | null,
  _usedTodayOverride?: number | null,
): string {
  return "";
}
