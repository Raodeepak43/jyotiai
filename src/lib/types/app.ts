import type { AgentId } from "@/lib/agents";
import type { BirthPlace } from "@/lib/types/onboarding";
import type { OrchestrationState, ConsultationStage } from "@/lib/orchestration/types";

export type SubscriptionStatus = "free" | "premium" | "trial";

export type ChartSummary = {
  lagna: string;
  moonSign: string;
  birthPlace: string;
  status?: "ready" | "pending_engine";
  sunSign?: string;
  nakshatra?: string;
  currentDasha?: string;
  dashas?: string[];
};

export type UserSettings = {
  dailyReminder?: boolean;
  notificationsEnabled?: boolean;
  shareAnalytics?: boolean;
};

export type UserProfile = {
  uid: string;
  name: string;
  dateOfBirth: string;
  timeOfBirth: string;
  birthPlace: BirthPlace;
  phoneNumber?: string;
  email?: string;
  onboardingComplete: boolean;
  language?: string;
  settings?: UserSettings;
  subscriptionStatus?: SubscriptionStatus;
  questionsUsedToday?: number;
  messagesUsedToday?: number;
  questionsDate?: string;
  chartSummary?: ChartSummary;
  createdAt?: Date;
  updatedAt?: Date;
};

export type FamilyChart = {
  id: string;
  label: string;
  relation?: string;
  name: string;
  dateOfBirth: string;
  timeOfBirth: string;
  birthPlace: BirthPlace;
  chartSummary?: ChartSummary;
  createdAt?: Date;
  updatedAt?: Date;
};

export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  id: string;
  sessionId: string;
  role: ChatRole;
  content: string;
  agentId: AgentId;
  createdAt?: Date;
};

export type ChatSession = {
  id: string;
  agentId: AgentId;
  title?: string;
  lastMessagePreview?: string;
  messageCount?: number;
  createdAt?: Date;
  updatedAt?: Date;
};

export type MatchAspect = {
  label: string;
  score: number;
  summary: string;
};

export type MatchResult = {
  id: string;
  chartAId: string;
  chartBId: string;
  overallScore: number;
  mangalDosha: boolean;
  verdict: string;
  aspects: MatchAspect[];
  createdAt?: Date;
};

export type ReadingRequest = {
  agentId: string;
  message: string;
  sessionId?: string;
  chartContext?: ChartSummary | Record<string, unknown>;
  language?: string;
  userName?: string;
  history?: Array<{ role: ChatRole; content: string }>;
  orchestrationState?: OrchestrationState;
};

export type ReadingResponse = {
  reply: string;
  questionsRemaining: number | null;
  limitEnforcement?: "server" | "client";
  refused?: boolean;
  orchestrationState?: OrchestrationState;
  stage?: ConsultationStage;
  usedClaude?: boolean;
  confidence?: number;
  sessionSummary?: OrchestrationState["sessionSummary"];
};

export type PanelRequest = {
  question: string;
  chartContext?: ChartSummary | Record<string, unknown>;
  language?: string;
};

export type PanelResponse = {
  consensus: string;
  agents: Array<{ name: string; opinion: string }>;
  confidence: number;
  /** @deprecated Use consensus */
  verdict?: string;
};
