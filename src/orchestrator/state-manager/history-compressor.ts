import type { OrchestrationState } from "@/lib/orchestration/types";
import type { SessionSummaryPayload } from "@/lib/types/voice";

type ChatTurn = { role: "user" | "assistant"; content: string };

/**
 * Never send full chat history to Claude.
 * Send session summary + at most the last two turns.
 */
export function compressHistoryForClaude(
  state: OrchestrationState | undefined,
  history: ChatTurn[] = [],
): ChatTurn[] {
  const recent = history.slice(-2);
  const summaryBlock = buildSummaryTurn(state?.sessionSummary);

  if (!summaryBlock) {
    return recent;
  }

  return ([{ role: "assistant" as const, content: summaryBlock }, ...recent] as ChatTurn[]).slice(-3);
}

export function toSessionSummaryPayload(
  state: OrchestrationState,
): SessionSummaryPayload {
  const summary = state.sessionSummary;
  return {
    activeTopic: state.activeTopic,
    emotion: state.emotion,
    consultationStage: state.stage,
    currentProblem: state.memory.currentProblem,
    nextQuestion: summary?.nextQuestion,
    importantFacts: extractImportantFacts(state),
  };
}

function buildSummaryTurn(
  summary: OrchestrationState["sessionSummary"],
): string | undefined {
  if (!summary) return undefined;

  const parts = [
    `[Session memory — internal only]`,
    summary.problem ? `Problem: ${summary.problem}` : undefined,
    `Topic: ${summary.activeTopic}`,
    `Emotion: ${summary.emotion}`,
    `Stage: ${summary.stage}`,
    summary.nextQuestion ? `Open thread: ${summary.nextQuestion}` : undefined,
  ].filter(Boolean);

  return parts.join(" | ");
}

function extractImportantFacts(state: OrchestrationState): string[] {
  const facts: string[] = [];

  if (state.memory.partnerName) facts.push(`Partner: ${state.memory.partnerName}`);
  if (state.memory.relationshipDuration) {
    facts.push(`Duration: ${state.memory.relationshipDuration}`);
  }
  if (state.memory.currentProblem) facts.push(`Problem: ${state.memory.currentProblem}`);
  if (state.relationship.maritalStatus) {
    facts.push(`Status: ${state.relationship.maritalStatus}`);
  }
  if (state.memory.importantEvents.length) {
    facts.push(...state.memory.importantEvents.slice(-3));
  }

  return facts.slice(0, 8);
}
