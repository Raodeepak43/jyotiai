import type { AgentId } from "@/lib/agents";
import type { UserContext } from "@/soul";

export type RelationshipMemory = {
  partnerName?: string;
  relationshipDuration?: string;
  maritalStatus?: string;
  children?: string;
  careerGoal?: string;
  business?: string;
  previousReadings: string[];
};

export type ConsultationScores = {
  understandingScore: number;
  trustScore: number;
  contextScore: number;
  confidenceScore: number;
};

export type SessionSummary = {
  problem?: string;
  emotion: EmotionState;
  stage: ConsultationStage;
  nextQuestion?: string;
  activeTopic: ActiveTopic;
  importantFacts?: string[];
  updatedAt: string;
};

export type AgentAffinities = Partial<Record<AgentId, number>>;

export type ConsultationStage =
  | "GREETING"
  | "UNDERSTANDING"
  | "QUESTIONING"
  | "ANALYSIS"
  | "GUIDANCE"
  | "FOLLOWUP"
  | "CRISIS";

export type ActiveTopic =
  | "LOVE"
  | "BREAKUP"
  | "CHEATING"
  | "MARRIAGE"
  | "CHILDREN"
  | "CAREER"
  | "BUSINESS"
  | "FINANCE"
  | "TIMING"
  | "SPIRITUALITY"
  | "GENERAL";

export type EmotionState =
  | "NORMAL"
  | "HAPPY"
  | "SAD"
  | "ANGRY"
  | "ANXIOUS"
  | "CONFUSED"
  | "HEARTBROKEN"
  | "GUILTY"
  | "LONELY"
  | "HOPEFUL";

export type ConsultationMemory = {
  currentProblem?: string;
  relationshipDuration?: string;
  partnerName?: string;
  recentTopics: string[];
  importantEvents: string[];
  answeredQuestions: string[];
  emotionalIntensity: number;
  turnCount: number;
};

export type OrchestrationState = {
  agentId: AgentId;
  stage: ConsultationStage;
  activeTopic: ActiveTopic;
  emotion: EmotionState;
  memory: ConsultationMemory;
  refusalIndex: number;
  lastAssistantReply?: string;
  lastRefusal?: string;
  relationship: RelationshipMemory;
  scores: ConsultationScores;
  mentionedChartFactors: string[];
  lastGuidance?: string;
  sessionSummary?: SessionSummary;
  agentAffinities: AgentAffinities;
};

export type MessageAnalysis = {
  intent: string;
  topic: ActiveTopic;
  emotion: EmotionState;
  isOffTopic: boolean;
  isInterruption: boolean;
  isSubstantive: boolean;
  isCrisis: boolean;
};

export type OrchestrationInput = {
  agentId: AgentId;
  message: string;
  userName?: string;
  language?: string;
  chartContext?: Record<string, unknown>;
  history?: Array<{ role: "user" | "assistant"; content: string }>;
  state?: OrchestrationState;
  userContext?: UserContext;
  voiceOutput?: boolean;
};

export type OrchestrationResult = {
  reply: string;
  state: OrchestrationState;
  refused: boolean;
  usedClaude: boolean;
  stage: ConsultationStage;
  confidence?: number;
  sessionSummary?: SessionSummary;
};

export function createInitialState(agentId: AgentId): OrchestrationState {
  return {
    agentId,
    stage: "GREETING",
    activeTopic: "GENERAL",
    emotion: "NORMAL",
    memory: {
      recentTopics: [],
      importantEvents: [],
      answeredQuestions: [],
      emotionalIntensity: 0,
      turnCount: 0,
    },
    refusalIndex: 0,
    relationship: { previousReadings: [] },
    scores: {
      understandingScore: 0,
      trustScore: 40,
      contextScore: 0,
      confidenceScore: 20,
    },
    mentionedChartFactors: [],
    agentAffinities: {},
  };
}
