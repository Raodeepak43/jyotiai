/**
 * JyotiAI Orchestration Layer — public API
 *
 * Single import surface for API routes, services, and UI.
 * Implementation modules live under orchestrator/* and lib/* (migration in progress).
 */

// ── Pipeline ────────────────────────────────────────────────────────────────
export {
  runSoulConsultation,
  runOrchestration,
  createInitialState,
} from "@/orchestrator/orchestrator";

export type {
  ActiveTopic,
  AgentAffinities,
  ConsultationMemory,
  ConsultationScores,
  ConsultationStage,
  EmotionState,
  MessageAnalysis,
  OrchestrationInput,
  OrchestrationResult,
  OrchestrationState,
  RelationshipMemory,
  SessionSummary,
} from "@/orchestrator/orchestrator";

// ── Context assembly ──────────────────────────────────────────────────────────
export { assembleConsultationContextBlock } from "@/orchestrator/context-assembler";
export { buildChartContextSlice, mergeChartContextIntoUserContext } from "@/orchestrator/chart-context/builder";
export { buildTarotContext, tarotContextPromptBlock } from "@/orchestrator/tarot-context/builder";
export { buildNumerologyContext, numerologyContextPromptBlock } from "@/orchestrator/numerology-context/builder";
export { familyVaultPromptBlock } from "@/orchestrator/family-vault";

// ── Agent selection ───────────────────────────────────────────────────────────
export { resolveAgentId, selectAgentForVoice } from "@/orchestrator/agent-selector";

// ── State manager ─────────────────────────────────────────────────────────────
export {
  compressHistoryForClaude,
  toSessionSummaryPayload,
} from "@/orchestrator/state-manager/history-compressor";

// ── Engines (re-exported barrels) ───────────────────────────────────────────
export * from "@/orchestrator/crisis-engine";
export * from "@/orchestrator/emotion-engine";
export * from "@/orchestrator/memory-engine";
export * from "@/orchestrator/topic-manager";
export * from "@/orchestrator/intent-engine";
export * from "@/orchestrator/prompt-builder";
export * from "@/orchestrator/response-validator";
export * from "@/orchestrator/session-summary";
export * from "@/orchestrator/reflection-engine";
export * from "@/orchestrator/confidence-layer";
