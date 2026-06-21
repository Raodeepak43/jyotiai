import { memoryHasEnoughContext } from "@/lib/orchestration/memory-engine";
import type { ConsultationStage, OrchestrationState } from "@/lib/orchestration/types";
import type { ConsultationScores } from "@/lib/orchestration/types";

export function updateConsultationScores(
  state: OrchestrationState,
  messageLength: number,
): ConsultationScores {
  const memory = state.memory;
  const prev = state.scores ?? {
    understandingScore: 0,
    trustScore: 40,
    contextScore: 0,
    confidenceScore: 20,
  };

  let understandingScore = prev.understandingScore;
  let contextScore = prev.contextScore;
  let trustScore = prev.trustScore;

  if (memory.currentProblem) understandingScore = Math.min(100, understandingScore + 18);
  if (memory.relationshipDuration) contextScore = Math.min(100, contextScore + 15);
  if (memory.importantEvents.length) contextScore = Math.min(100, contextScore + 10);
  if (messageLength > 30) understandingScore = Math.min(100, understandingScore + 8);
  if (memory.turnCount >= 3) trustScore = Math.min(100, trustScore + 6);

  const confidenceScore = Math.round(
    understandingScore * 0.35 +
      contextScore * 0.35 +
      trustScore * 0.2 +
      stageBoost(state.stage),
  );

  return {
    understandingScore,
    trustScore,
    contextScore,
    confidenceScore: Math.min(100, confidenceScore),
  };
}

function stageBoost(stage: ConsultationStage): number {
  switch (stage) {
    case "GREETING":
      return 5;
    case "UNDERSTANDING":
      return 15;
    case "QUESTIONING":
      return 25;
    case "ANALYSIS":
      return 45;
    case "GUIDANCE":
    case "FOLLOWUP":
      return 55;
    default:
      return 0;
  }
}

export function computeBaseConfidence(
  scores: ConsultationScores,
  state: OrchestrationState,
): number {
  if (!memoryHasEnoughContext(state.memory) && state.stage !== "CRISIS") {
    return Math.min(scores.confidenceScore, 45);
  }
  return scores.confidenceScore;
}

export function shouldAnalyzeNow(confidence: number, stage: ConsultationStage): boolean {
  return confidence >= 70 && ["ANALYSIS", "GUIDANCE", "FOLLOWUP"].includes(stage);
}
