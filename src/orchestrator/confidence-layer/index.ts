export {
  getConfidenceBand,
  resolveResponseMode,
  confidencePromptHint,
  bandLabel,
} from "@/orchestrator/confidence-layer/confidence-layer";

export {
  updateConsultationScores,
  computeBaseConfidence,
  shouldAnalyzeNow,
} from "@/orchestrator/confidence-layer/score-calculator";

/** @deprecated Use computeBaseConfidence */
export { computeBaseConfidence as computeConfidence } from "@/orchestrator/confidence-layer/score-calculator";
