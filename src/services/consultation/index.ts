/**
 * Authenticated consultation — shared by POST /api/reading and POST /api/voice.
 * Loads Soul Profile from Firebase, runs orchestration, persists life profile.
 */
export {
  isQuestionLimitError,
  resolveAgentFromRequest,
  runAuthenticatedConsultation,
} from "@/services/consultation/run-consultation";

export type {
  ConsultationRunOptions,
  ConsultationRunResult,
} from "@/services/consultation/run-consultation";
