/** @deprecated Import from `@/soul` */
export {
  buildSoulContext,
  getKnownFacts,
  updateSessionAfterTurn,
  buildUserContext,
  buildSoulProfile,
  mergeLifeProfileFromState,
  buildSessionSummary,
  assembleConsultationContextBlock,
  buildSoulProfilePromptBlock,
  SOUL_PROFILE_GUARDRAILS,
  type SoulProfile,
  type LifeProfile,
  type UserContext,
  type FamilyVaultEntry,
} from "@/soul";

export type {
  ReflectionPlan,
  RelevantChartSlice,
  SoulContext,
} from "@/lib/soul/types";
export {
  buildDestinyTimeline,
  extractLifeEvents,
  placeholderDestinyFeed,
} from "@/lib/soul/destiny-modules";
export { suggestPreferredAgent } from "@/lib/soul/agent-learning";
