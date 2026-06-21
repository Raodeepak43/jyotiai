import type {
  ConsultationStage,
  EmotionState,
  OrchestrationState,
} from "@/lib/orchestration/types";
import type { UserContext } from "@/soul";

export type ReflectionInput = {
  message: string;
  state: OrchestrationState;
  userContext?: UserContext;
  baseConfidence: number;
  isCrisis?: boolean;
};

export type ReflectionResult = {
  shouldAsk: boolean;
  shouldAnswer: boolean;
  needsChart: boolean;
  needsMemory: boolean;
  confidence: number;
  reasoning: string;
  /** Internal metadata for prompt builder */
  isEmotionalDistress: boolean;
  isConfused: boolean;
  isRepeating: boolean;
  missingInformation: string[];
};

export type ConfidenceBand = "ASK" | "BALANCED" | "ANALYZE";

export type ResponseMode = "ASK" | "ANSWER" | "REFUSE" | "CRISIS";

export type { ConsultationStage, EmotionState };
