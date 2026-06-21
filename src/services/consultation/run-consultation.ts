import { buildChartContext } from "@/lib/ai/chart-context";
import { getAgentOrDefault, isAgentId, type AgentId } from "@/lib/agents";
import { loadServerUserBundle } from "@/lib/firebase/server-profile";
import { saveLifeProfile } from "@/lib/firebase/soul-profile-store";
import { log } from "@/lib/observability/logger";
import {
  assertQuestionAllowed,
  incrementQuestionsUsedServer,
  QuestionLimitError,
  questionsRemaining,
} from "@/lib/firebase/server-users";
import { createInitialState, runSoulConsultation } from "@/orchestrator";
import { selectAgentForVoice } from "@/orchestrator/agent-selector";
import { compressHistoryForClaude, toSessionSummaryPayload } from "@/orchestrator/state-manager/history-compressor";
import { buildSoulContext, mergeLifeProfileFromState } from "@/soul";
import type { VoiceRequest, VoiceResponse } from "@/lib/types/voice";

export type ConsultationRunOptions = {
  uid: string;
  idToken: string;
  agentId: AgentId;
  message: string;
  orchestrationState?: VoiceRequest["orchestrationState"];
  history?: VoiceRequest["history"];
  chartContext?: Record<string, unknown>;
  language?: string;
  userName?: string;
  enforceLimits?: boolean;
  voiceOutput?: boolean;
};

export type ConsultationRunResult = VoiceResponse & {
  limitEnforcement?: "server" | "client";
};

export async function runAuthenticatedConsultation(
  options: ConsultationRunOptions,
): Promise<ConsultationRunResult> {
  const agentId = selectAgentForVoice({
    agent: options.agentId,
    message: options.message,
    currentAgent: options.orchestrationState?.agentId,
  });

  getAgentOrDefault(agentId);

  let limitState: Awaited<ReturnType<typeof assertQuestionAllowed>> = {
    enforcedOnServer: false,
    usedToday: 0,
  };

  if (options.enforceLimits !== false) {
    limitState = await assertQuestionAllowed(options.uid, options.idToken);
  }

  const userBundle = await loadServerUserBundle(options.uid, options.idToken);
  const orchestrationState =
    options.orchestrationState ?? createInitialState(agentId);

  const clientChart = options.chartContext
    ? buildChartContext(userBundle.profile ?? undefined, options.chartContext)
    : buildChartContext(userBundle.profile ?? undefined);

  const userContext = userBundle.profile
    ? buildSoulContext({
        profile: userBundle.profile,
        state: orchestrationState,
        chartExtras: clientChart,
        familyCharts: userBundle.familyCharts,
        storedLifeProfile: userBundle.lifeProfile,
        storedSoulExtras: userBundle.soulExtras,
      })
    : undefined;

  const compressedHistory = compressHistoryForClaude(
    orchestrationState,
    options.history,
  );

  const result = await runSoulConsultation({
    agentId,
    message: options.message.trim(),
    userName: userContext?.soulProfile.basicInfo.name ?? options.userName,
    language: userContext?.soulProfile.basicInfo.language ?? options.language ?? "en",
    chartContext: userContext?.chartContext ?? clientChart,
    history: compressedHistory,
    state: options.orchestrationState,
    userContext,
    voiceOutput: options.voiceOutput,
  });

  if (userBundle.profile && result.usedClaude) {
    const lifeProfile = mergeLifeProfileFromState(
      userBundle.lifeProfile,
      result.state,
    );
    void saveLifeProfile(options.uid, lifeProfile).catch(() => undefined);
  }

  if (result.usedClaude && limitState.enforcedOnServer) {
    try {
      await incrementQuestionsUsedServer(options.uid, options.idToken);
    } catch (incrementError) {
      log.firebase("question_increment_failed", {
        uid: options.uid,
        message:
          incrementError instanceof Error
            ? incrementError.message
            : "Unknown increment error",
      });
    }
  }

  const remaining =
    result.usedClaude && limitState.enforcedOnServer
      ? questionsRemaining({
          ...limitState,
          usedToday: limitState.usedToday + 1,
        })
      : limitState.enforcedOnServer
        ? questionsRemaining(limitState)
        : null;

  return {
    transcript: options.message.trim(),
    reply: result.reply,
    agent: agentId,
    orchestrationState: result.state,
    stage: result.stage,
    emotion: result.state.emotion,
    sessionSummary: toSessionSummaryPayload(result.state),
    refused: result.refused,
    usedClaude: result.usedClaude,
    confidence: result.confidence,
    questionsRemaining: remaining,
    limitEnforcement: limitState.enforcedOnServer ? "server" : "client",
  };
}

export function isQuestionLimitError(error: unknown): boolean {
  return error instanceof QuestionLimitError;
}

export function resolveAgentFromRequest(
  agent: string | undefined,
  message: string,
): AgentId {
  if (agent && isAgentId(agent)) return agent;
  return selectAgentForVoice({ agent, message });
}
