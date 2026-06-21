import { generateReading } from "@/lib/ai/anthropic";
import { classifyIntent, isConversationMeta } from "@/lib/intent/router";
import { buildCrisisResponse, detectCrisis } from "@/lib/orchestration/crisis-engine";
import { detectEmotion } from "@/lib/orchestration/emotion-engine";
import {
  applyStageTransition,
  extractMemoryUpdates,
  mergeMemory,
  recordAssistantQuestions,
} from "@/lib/orchestration/memory-engine";
import { getRotatingRefusal, isOffTopicMessage } from "@/lib/orchestration/off-topic";
import { buildOrchestrationPrompt } from "@/lib/orchestration/prompt-builder";
import { validateResponse } from "@/lib/orchestration/response-validator";
import { detectTopic, resolveActiveTopic } from "@/lib/orchestration/topic-manager";
import type {
  MessageAnalysis,
  OrchestrationInput,
  OrchestrationResult,
  OrchestrationState,
} from "@/lib/orchestration/types";
import { createInitialState } from "@/lib/orchestration/types";
import { updateAgentAffinities } from "@/lib/soul/agent-learning";
import { applyContradictionGuard } from "@/lib/soul/contradiction-detector";
import {
  computeBaseConfidence,
  confidencePromptHint,
  resolveResponseMode,
  shouldAnalyzeNow,
  updateConsultationScores,
} from "@/orchestrator/confidence-layer";
import { getDynamicPersonality } from "@/lib/soul/dynamic-personality";
import { softenHallucination } from "@/lib/soul/hallucination-guard";
import { runReflection } from "@/orchestrator/reflection-engine";
import {
  buildRelevantChartSlice,
  extractMentionedFactors,
} from "@/lib/soul/relevance-engine";
import {
  buildRelationshipRecall,
  extractRelationshipMemory,
  mergeRelationshipMemory,
} from "@/lib/soul/relationship-memory";
import {
  assessOutputQuality,
  buildRetryInstruction,
  shouldRetry,
} from "@/lib/soul/retry-engine";
import { getSacredKnowledge } from "@/lib/soul/sacred-knowledge";
import { buildSessionSummary } from "@/soul";
import type { UserContext } from "@/soul";
import { KNOWN_INFO_RETRY_HINT, hasKnownInfoViolation } from "@/lib/soul/known-info-guard";
import {
  buildKnownUserGreeting,
  buildSoulProfilePromptBlock,
} from "@/soul";
import { getTimeAwarenessContext } from "@/lib/soul/time-awareness";
import { extendOrchestrationState } from "@/lib/soul/types";
import { voicePromptHint } from "@/lib/soul/voice-personality";

function analyzeMessage(
  message: string,
  state: OrchestrationState,
): MessageAnalysis {
  const { intent } = classifyIntent(message);
  const detectedTopic = detectTopic(message);
  const isInterruption =
    detectedTopic !== "GENERAL" &&
    state.activeTopic !== "GENERAL" &&
    detectedTopic !== state.activeTopic &&
    !isConversationMeta(message);

  return {
    intent,
    topic: resolveActiveTopic(state.activeTopic, detectedTopic, isInterruption),
    emotion: detectEmotion(message, state.emotion),
    isOffTopic: isOffTopicMessage(message, state.agentId),
    isInterruption,
    isSubstantive: message.trim().length > 8 && !isConversationMeta(message),
    isCrisis: detectCrisis(message),
  };
}

function normalizeState(
  input: OrchestrationInput,
): OrchestrationState {
  const base = input.state ?? createInitialState(input.agentId);
  return extendOrchestrationState({ ...base, agentId: input.agentId });
}

async function generateWithRetry(options: {
  systemPrompt: string;
  message: string;
  history: Array<{ role: "user" | "assistant"; content: string }>;
  state: OrchestrationState;
  userContext?: UserContext;
}): Promise<string> {
  const rawReply = await generateReading(
    options.systemPrompt,
    options.message,
    options.history,
  );

  let reply = validateResponse(rawReply, options.state, options.userContext);
  const issues = assessOutputQuality(reply, {
    lastReply: options.state.lastAssistantReply,
    stage: options.state.stage,
  });

  if (options.userContext && hasKnownInfoViolation(reply, options.userContext)) {
    issues.push("known_info_question");
  }

  if (!shouldRetry(issues)) {
    return reply;
  }

  const retryPrompt = `${options.systemPrompt}\n\n${buildRetryInstruction(issues)}\n${KNOWN_INFO_RETRY_HINT}`;
  const retryRaw = await generateReading(
    retryPrompt,
    options.message,
    options.history,
  );

  reply = validateResponse(retryRaw, options.state, options.userContext);
  return reply;
}

function finalizeReply(
  reply: string,
  state: OrchestrationState,
  userContext?: UserContext,
): string {
  let final = softenHallucination(reply, state.stage);
  final = applyContradictionGuard(final, state.lastGuidance);
  return validateResponse(final, state, userContext);
}

/**
 * Orchestration pipeline:
 * Observe → Crisis → Emotion → Topic → Memory → Reflection → Confidence
 * → Chart Selection → Prompt Builder → Claude → Validator → Session Summary → Response
 */
export async function runSoulConsultation(
  input: OrchestrationInput,
): Promise<OrchestrationResult> {
  let state = normalizeState(input);

  const userContext = input.userContext;

  if (detectCrisis(input.message)) {
    const reply = finalizeReply(buildCrisisResponse(input.userName), {
      ...state,
      stage: "CRISIS",
    }, userContext);

    const sessionSummary = buildSessionSummary(
      { ...state, stage: "CRISIS", emotion: "SAD" },
      reply,
    );

    return {
      reply,
      state: {
        ...state,
        stage: "CRISIS",
        emotion: "SAD",
        lastAssistantReply: reply,
        sessionSummary,
      },
      refused: false,
      usedClaude: false,
      stage: "CRISIS",
      confidence: 0,
      sessionSummary,
    };
  }

  const analysis = analyzeMessage(input.message, state);

  if (analysis.isOffTopic) {
    const refusal = getRotatingRefusal(state.agentId, state.refusalIndex);
    const reply = finalizeReply(refusal, state, userContext);

    return {
      reply,
      state: {
        ...state,
        refusalIndex: state.refusalIndex + 1,
        lastRefusal: reply,
        lastAssistantReply: reply,
      },
      refused: true,
      usedClaude: false,
      stage: state.stage,
      confidence: state.scores.confidenceScore,
      sessionSummary: state.sessionSummary,
    };
  }

  const memoryUpdates = extractMemoryUpdates(input.message, analysis.topic);
  const relationshipUpdates = extractRelationshipMemory(
    input.message,
    analysis.topic,
  );

  state = {
    ...state,
    activeTopic: analysis.topic,
    emotion: analysis.emotion,
    memory: mergeMemory(state.memory, memoryUpdates, analysis.topic),
    relationship: mergeRelationshipMemory(state.relationship, relationshipUpdates),
    agentAffinities: updateAgentAffinities(state.agentAffinities, analysis.topic),
    scores: updateConsultationScores(state, input.message.length),
  };

  state = {
    ...state,
    stage: applyStageTransition(state),
  };

  const confidence = computeBaseConfidence(state.scores, state);
  const reflection = runReflection({
    message: input.message,
    state,
    userContext,
    baseConfidence: confidence,
    isCrisis: false,
  });

  const mode = resolveResponseMode({
    reflection,
    stage: state.stage,
  });

  if (!shouldAnalyzeNow(confidence, state.stage) || reflection.shouldAsk) {
    state = {
      ...state,
      stage: ["ANALYSIS", "GUIDANCE"].includes(state.stage) ? "QUESTIONING" : state.stage,
    };
  }

  const chartContext =
    userContext?.chartContext ?? input.chartContext;

  const relevantChart = buildRelevantChartSlice({
    topic: state.activeTopic,
    stage: state.stage,
    chartContext,
    alreadyMentioned: state.mentionedChartFactors,
    chartNeeded: reflection.needsChart && mode === "ANSWER",
  });

  const systemPrompt = buildOrchestrationPrompt({
    state,
    chartContext,
    language: userContext?.soulProfile.basicInfo.language ?? input.language ?? "en",
    userName: userContext?.soulProfile.basicInfo.name ?? input.userName,
    voiceOutput: input.voiceOutput,
    soulProfileBlock: userContext ? buildSoulProfilePromptBlock(userContext) : undefined,
    knownUserHint: userContext ? buildKnownUserGreeting(userContext) : undefined,
    soul: {
      dynamicPersonality: getDynamicPersonality(state.agentId, state.emotion),
      timeAwareness: getTimeAwarenessContext(),
      relationshipRecall: buildRelationshipRecall(state.relationship, input.userName),
      sacredKnowledge: getSacredKnowledge(state.activeTopic),
      relevantChart,
      confidenceHint: `${confidencePromptHint(confidence, mode)} Reflection: ${reflection.reasoning}`,
      reflectionMode: mode,
      voiceHint: voicePromptHint(state.agentId),
    },
  });

  const rawReply = await generateWithRetry({
    systemPrompt,
    message: input.message.trim(),
    history: input.history ?? [],
    state,
    userContext,
  });

  let reply = finalizeReply(rawReply, state, userContext);
  const mentioned = extractMentionedFactors(reply);

  const sessionSummary = buildSessionSummary(state, reply);
  const isGuidance = ["ANALYSIS", "GUIDANCE", "FOLLOWUP"].includes(state.stage);

  state = {
    ...state,
    memory: recordAssistantQuestions(state.memory, reply),
    lastAssistantReply: reply,
    mentionedChartFactors: [...new Set([...state.mentionedChartFactors, ...mentioned])].slice(-8),
    lastGuidance: isGuidance ? reply : state.lastGuidance,
    sessionSummary,
    stage:
      state.stage === "GUIDANCE" || state.memory.turnCount >= 6
        ? "FOLLOWUP"
        : state.stage,
  };

  return {
    reply,
    state,
    refused: false,
    usedClaude: true,
    stage: state.stage,
    confidence,
    sessionSummary,
  };
}

/** @deprecated Use runSoulConsultation — kept as alias for existing imports */
export async function runOrchestration(
  input: OrchestrationInput,
): Promise<OrchestrationResult> {
  return runSoulConsultation(input);
}
