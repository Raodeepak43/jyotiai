import type { OrchestrationState } from "@/lib/orchestration/types";
import type { UserContext } from "@/soul/soul-profile";

export type SessionMemorySnapshot = Pick<
  UserContext,
  "currentMemory" | "activeTopic" | "emotion" | "consultationStage" | "sessionSummary"
>;

export function attachSessionMemory(
  state: OrchestrationState,
): SessionMemorySnapshot {
  return {
    currentMemory: state.memory,
    activeTopic: state.activeTopic,
    emotion: state.emotion,
    consultationStage: state.stage,
    sessionSummary: state.sessionSummary,
  };
}
