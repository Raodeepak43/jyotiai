/**
 * Soul Engine — public API
 *
 * Owns: identity, profiles, session memory, context assembly.
 * Does NOT own: crisis, emotion routing, reflection, Claude, Dograh.
 */
export {
  buildSoulContext,
  getKnownFacts,
  updateSessionAfterTurn,
  type SoulContextInput,
} from "@/soul/soul-engine";

export {
  buildUserContext,
  mergeChartContextIntoUserContext,
  assembleConsultationContextBlock,
  buildSoulProfilePromptBlock,
  buildKnownUserGreeting,
  lifeProfileToFirestore,
  soulProfileSnapshotToFirestore,
  SOUL_PROFILE_GUARDRAILS,
} from "@/soul/user-context-builder";

export {
  buildSoulProfile,
  computeAge,
  type SoulProfile,
  type SoulBasicInfo,
  type SoulBirthData,
  type UserContext,
} from "@/soul/soul-profile";

export {
  buildLifeProfile,
  mergeLifeProfileFromState,
  type LifeProfile,
} from "@/soul/life-profile";

export { buildFamilyVault, familyVaultPromptBlock, type FamilyVaultEntry } from "@/soul/family-vault";

export {
  buildChartData,
  soulProfileToChartContext,
  type SoulChartData,
} from "@/soul/chart-profile";

export { buildChartContextSlice, type ChartContextSlice } from "@/soul/chart-profile-slice";

export {
  buildTarotProfile,
  tarotContextPromptBlock,
  buildTarotContext,
  type TarotProfile,
} from "@/soul/tarot-profile";

export {
  buildNumerologyProfile,
  numerologyContextPromptBlock,
  buildNumerologyContext,
  type NumerologyProfile,
} from "@/soul/numerology-profile";

export { buildPreferences, type SoulPreferences } from "@/soul/preferences-profile";

export { buildSessionSummary } from "@/soul/session-summary";

export { attachSessionMemory, type SessionMemorySnapshot } from "@/soul/session-memory";

export { loadProfilesFromBundle, type LoadedProfiles, type ProfileLoaderInput } from "@/soul/profile-loader";

export { getRelationshipKnownFacts } from "@/soul/relationship-profile";
