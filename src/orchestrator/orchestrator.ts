/**
 * JyotiAI Orchestration Layer — pipeline entry
 *
 * THE PRODUCT lives here. Claude is reasoning. Dograh is voice. Memory is soul.
 *
 * Pipeline (one message):
 *
 *   1. OBSERVE     — normalize state, load user context (via services/consultation)
 *   2. CRISIS      — highest priority; lock to CRISIS stage if triggered
 *   3. UNDERSTAND  — emotion engine, topic manager, intent classifier
 *   4. REMEMBER    — memory engine merges facts; never re-ask known info
 *   5. REFLECT     — reflection engine (ask vs answer, chart need, repetition)
 *   6. CONFIDENCE  — 0–30 ask, 30–70 balanced, 70–100 analyze
 *   7. SELECT      — chart context slice when reflection.needsChart
 *   8. PROMPT      — prompt builder + agent system prompt + soul profile block
 *   9. CLAUDE      — generateReading (compressed history, not full chat)
 *  10. VALIDATE    — response validator; retry if robotic / chart dump / forbidden
 *  11. RESPOND     — session summary update; stage transition; persist life profile
 *
 * Voice path: identical pipeline → Dograh TTS receives reply + emotion metadata only.
 *
 * Import from `@/orchestrator` — not from `@/lib/orchestration` in new code.
 */

export {
  runSoulConsultation,
  /** @deprecated Use runSoulConsultation */
  runOrchestration,
} from "@/lib/orchestration/orchestrator";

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
} from "@/lib/orchestration/types";

export { createInitialState } from "@/lib/orchestration/types";
