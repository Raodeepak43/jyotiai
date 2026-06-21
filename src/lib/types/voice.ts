import type { AgentId } from "@/lib/agents";
import type {
  ConsultationStage,
  EmotionState,
  OrchestrationState,
} from "@/lib/orchestration/types";
import type { ActiveTopic } from "@/lib/orchestration/types";

export type SessionSummaryPayload = {
  activeTopic: ActiveTopic;
  emotion: EmotionState;
  consultationStage: ConsultationStage;
  currentProblem?: string;
  nextQuestion?: string;
  importantFacts: string[];
};

export type VoiceRequest = {
  userId?: string;
  agent: string;
  message?: string;
  audioBase64?: string;
  audioMimeType?: string;
  sessionId?: string;
  synthesize?: boolean;
  orchestrationState?: OrchestrationState;
  history?: Array<{ role: "user" | "assistant"; content: string }>;
  chartContext?: Record<string, unknown>;
  language?: string;
};

export type VoiceSynthesisMeta = {
  speed: number;
  pitch?: number;
  voiceId?: string;
  style?: string;
  mimeType: string;
};

export type VoiceResponse = {
  transcript: string;
  reply: string;
  agent: AgentId;
  orchestrationState: OrchestrationState;
  stage: ConsultationStage;
  emotion: EmotionState;
  sessionSummary: SessionSummaryPayload;
  refused?: boolean;
  usedClaude?: boolean;
  confidence?: number;
  questionsRemaining?: number | null;
  audioBase64?: string;
  audioMimeType?: string;
  voice?: VoiceSynthesisMeta;
};

export type DograhWebhookPayload = {
  workflow_run_id?: string;
  call_id?: string;
  user_id?: string;
  agent?: string;
  transcript?: string;
  message?: string;
  user_message?: string;
  session_id?: string;
  synthesize?: boolean;
};
