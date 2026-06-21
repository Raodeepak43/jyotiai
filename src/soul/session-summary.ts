import type { OrchestrationState, SessionSummary } from "@/lib/orchestration/types";

export function buildSessionSummary(
  state: OrchestrationState,
  lastReply: string,
): SessionSummary {
  const nextQuestion = extractNextQuestion(lastReply);

  return {
    problem: state.memory.currentProblem,
    emotion: state.emotion,
    stage: state.stage,
    nextQuestion,
    activeTopic: state.activeTopic,
    importantFacts: extractImportantFacts(state),
    updatedAt: new Date().toISOString(),
  };
}

function extractImportantFacts(state: OrchestrationState): string[] {
  const facts: string[] = [];
  if (state.memory.partnerName) facts.push(`Partner: ${state.memory.partnerName}`);
  if (state.memory.relationshipDuration) {
    facts.push(`Duration: ${state.memory.relationshipDuration}`);
  }
  if (state.relationship.maritalStatus) {
    facts.push(`Status: ${state.relationship.maritalStatus}`);
  }
  if (state.memory.importantEvents.length) {
    facts.push(...state.memory.importantEvents.slice(-3));
  }
  return facts.slice(0, 8);
}

function extractNextQuestion(reply: string): string | undefined {
  const match = reply.match(/[^.!?]*\?/);
  return match?.[0]?.trim();
}
