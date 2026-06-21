import type { ActiveTopic, ConsultationStage, OrchestrationState } from "@/lib/orchestration/types";
import { getKnownFacts } from "@/soul";
import type { ReflectionInput, ReflectionResult } from "@/orchestrator/reflection-engine/types";

const DISTRESS_EMOTIONS = new Set([
  "SAD",
  "ANXIOUS",
  "ANGRY",
  "HEARTBROKEN",
  "GUILTY",
  "LONELY",
]);

const EARLY_STAGES = new Set<ConsultationStage>([
  "GREETING",
  "UNDERSTANDING",
  "QUESTIONING",
]);

/**
 * Internal reflection before prompt building.
 * Thinks through emotion, topic, stage, known facts, chart need, ask vs answer.
 */
export function runReflection(input: ReflectionInput): ReflectionResult {
  const { message, state, userContext, baseConfidence, isCrisis = false } = input;
  const memory = state.memory;
  const known = userContext ? getKnownFacts(userContext) : new Set<string>();
  const missing = detectMissingInformation(state, known);
  const isConfused = state.emotion === "CONFUSED";
  const isEmotionalDistress = DISTRESS_EMOTIONS.has(state.emotion);
  const isRepeating = detectRepetition(state, message);

  const notes: string[] = [
    `Emotion=${state.emotion}`,
    `Topic=${state.activeTopic}`,
    `Stage=${state.stage}`,
    `Confidence=${baseConfidence}`,
  ];

  if (isCrisis) {
    return {
      shouldAsk: false,
      shouldAnswer: false,
      needsChart: false,
      needsMemory: false,
      confidence: 0,
      reasoning: "Crisis detected — safety only, no astrology.",
      isEmotionalDistress: true,
      isConfused: false,
      isRepeating: false,
      missingInformation: missing,
    };
  }

  if (isRepeating) {
    notes.push("User may be circling — avoid repeating last reply");
  }
  if (isConfused) {
    notes.push("User sounds confused — one clear question at a time");
  }
  if (isEmotionalDistress) {
    notes.push("Emotional distress — acknowledge before analyzing");
  }
  if (missing.length) {
    notes.push(`Missing: ${missing.join(", ")}`);
  }

  const lowConfidence = baseConfidence < 30;
  const highConfidence = baseConfidence >= 70;
  const balanced = baseConfidence >= 30 && baseConfidence < 70;

  const earlyStage = EARLY_STAGES.has(state.stage);
  const analyzeStage = ["ANALYSIS", "GUIDANCE", "FOLLOWUP"].includes(state.stage);

  let shouldAsk =
    earlyStage ||
    lowConfidence ||
    missing.length > 0 ||
    isConfused ||
    (isEmotionalDistress && !memory.currentProblem) ||
    isRepeating;

  let shouldAnswer =
    !shouldAsk &&
    (highConfidence || (balanced && analyzeStage && missing.length === 0));

  if (balanced && !shouldAsk && !shouldAnswer) {
    shouldAsk = earlyStage || missing.length > 0;
    shouldAnswer = !shouldAsk && analyzeStage;
  }

  if (highConfidence && analyzeStage && missing.length === 0) {
    shouldAsk = false;
    shouldAnswer = true;
  }

  if (lowConfidence) {
    shouldAsk = true;
    shouldAnswer = false;
  }

  const needsChart = shouldAnswer && highConfidence && analyzeStage;
  const needsMemory = missing.length > 0 || !memory.currentProblem;

  notes.push(
    shouldAsk ? "Decision: ask first" : shouldAnswer ? "Decision: gentle answer" : "Decision: listen",
  );
  if (needsChart) notes.push("Chart factor allowed if relevant");
  if (needsMemory) notes.push("More context needed from user");

  return {
    shouldAsk,
    shouldAnswer,
    needsChart,
    needsMemory,
    confidence: baseConfidence,
    reasoning: notes.join(" | "),
    isEmotionalDistress,
    isConfused,
    isRepeating,
    missingInformation: missing,
  };
}

function detectMissingInformation(
  state: OrchestrationState,
  known: Set<string>,
): string[] {
  const memory = state.memory;
  const missing: string[] = [];

  if (!memory.currentProblem) {
    missing.push("what the real concern is");
  }

  if (
    isRelationshipTopic(state.activeTopic) &&
    !memory.relationshipDuration &&
    !known.has("relationshipDuration")
  ) {
    missing.push("how long the situation has been going on");
  }

  if (
    state.activeTopic === "CAREER" &&
    !state.relationship?.careerGoal &&
    !known.has("career")
  ) {
    missing.push("what they want professionally");
  }

  return missing;
}

function isRelationshipTopic(topic: ActiveTopic): boolean {
  return ["LOVE", "BREAKUP", "CHEATING", "MARRIAGE"].includes(topic);
}

function detectRepetition(state: OrchestrationState, message: string): boolean {
  const normalized = message.trim().toLowerCase();
  if (normalized.length < 12) return false;

  if (
    state.lastAssistantReply &&
    state.memory.answeredQuestions.some((q) =>
      normalized.includes(q.slice(0, 20).toLowerCase()),
    )
  ) {
    return true;
  }

  return state.memory.turnCount >= 2 && !state.memory.currentProblem;
}

/** Legacy adapter for code still expecting ReflectionPlan */
export function reflectionToLegacyPlan(result: ReflectionResult): {
  userFeeling: string;
  missingInformation: string[];
  shouldAsk: boolean;
  shouldAnalyze: boolean;
  chartNeeded: boolean;
  isEmotionalDistress: boolean;
  isCrisis: boolean;
  internalNotes: string;
} {
  return {
    userFeeling: result.isEmotionalDistress ? "distressed" : "present",
    missingInformation: result.missingInformation,
    shouldAsk: result.shouldAsk,
    shouldAnalyze: result.shouldAnswer,
    chartNeeded: result.needsChart,
    isEmotionalDistress: result.isEmotionalDistress,
    isCrisis: result.confidence === 0 && result.reasoning.includes("Crisis"),
    internalNotes: result.reasoning,
  };
}
