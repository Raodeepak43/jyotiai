import type { AgentId } from "@/lib/agents";
import type {
  ActiveTopic,
  ConsultationStage,
  EmotionState,
  OrchestrationState,
} from "@/lib/orchestration/types";

export type {
  RelationshipMemory,
  ConsultationScores,
  SessionSummary,
  AgentAffinities,
} from "@/lib/orchestration/types";

export type ReflectionPlan = {
  userFeeling: string;
  missingInformation: string[];
  shouldAsk: boolean;
  shouldAnalyze: boolean;
  chartNeeded: boolean;
  isEmotionalDistress: boolean;
  isCrisis: boolean;
  internalNotes: string;
};

export type RelevantChartSlice = {
  factors: Record<string, string>;
  instruction: string;
};

export type SoulContext = {
  reflection: ReflectionPlan;
  relevantChart?: RelevantChartSlice;
  dynamicPersonality: string;
  timeAwareness: string;
  relationshipRecall?: string;
  sacredKnowledge?: string;
  confidence: number;
  mode: "ASK" | "ANSWER" | "REFUSE" | "CRISIS";
};

export function defaultRelationshipMemory(): OrchestrationState["relationship"] {
  return { previousReadings: [] };
}

export function defaultConsultationScores(): OrchestrationState["scores"] {
  return {
    understandingScore: 0,
    trustScore: 40,
    contextScore: 0,
    confidenceScore: 20,
  };
}

export function extendOrchestrationState(state: OrchestrationState): OrchestrationState {
  return {
    ...state,
    relationship: {
      ...defaultRelationshipMemory(),
      ...state.relationship,
      previousReadings: state.relationship?.previousReadings ?? [],
    },
    scores: {
      ...defaultConsultationScores(),
      ...state.scores,
    },
    mentionedChartFactors: state.mentionedChartFactors ?? [],
    agentAffinities: state.agentAffinities ?? {},
  };
}

export type { AgentId, ActiveTopic, ConsultationStage, EmotionState };
