/** @deprecated Import from `@/orchestrator/confidence-layer` */
export {
  getConfidenceBand,
  confidencePromptHint,
  bandLabel,
  updateConsultationScores,
  computeBaseConfidence,
  computeConfidence,
  shouldAnalyzeNow,
} from "@/orchestrator/confidence-layer";

import type { ConsultationStage } from "@/lib/orchestration/types";
import type { ReflectionPlan } from "@/lib/soul/types";
import type { ReflectionResult } from "@/orchestrator/reflection-engine/types";
import {
  confidencePromptHint,
  resolveResponseMode as resolveMode,
} from "@/orchestrator/confidence-layer";

function planToReflectionResult(
  reflection: ReflectionPlan,
  confidence: number,
): ReflectionResult {
  return {
    shouldAsk: reflection.shouldAsk,
    shouldAnswer: reflection.shouldAnalyze,
    needsChart: reflection.chartNeeded,
    needsMemory: reflection.missingInformation.length > 0,
    confidence,
    reasoning: reflection.internalNotes,
    isEmotionalDistress: reflection.isEmotionalDistress,
    isConfused: false,
    isRepeating: false,
    missingInformation: reflection.missingInformation,
  };
}

/** @deprecated Use resolveResponseMode from `@/orchestrator/confidence-layer` with ReflectionResult */
export function resolveResponseMode(options: {
  confidence: number;
  reflection: ReflectionPlan;
  stage: ConsultationStage;
}): "ASK" | "ANSWER" | "REFUSE" | "CRISIS" {
  return resolveMode({
    reflection: planToReflectionResult(options.reflection, options.confidence),
    stage: options.stage,
  });
}
