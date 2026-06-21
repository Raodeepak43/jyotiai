import { buildChartContext } from "@/lib/ai/chart-context";
import {
  getAgentSystemPrompt,
  hasDedicatedSystemPrompt,
} from "@/lib/agents/agent-prompts";
import { getAgentOrDefault } from "@/lib/agents";
import { ASTROLOGY_GUARDRAILS } from "@/lib/astrology/guardrails";
import { emotionToneHint } from "@/lib/orchestration/emotion-engine";
import {
  memoryContextBlock,
  stageMemoryHint,
} from "@/lib/orchestration/memory-engine";
import type {
  ConsultationStage,
  OrchestrationState,
} from "@/lib/orchestration/types";
import { HALLUCINATION_PROMPT_RULE } from "@/lib/soul/hallucination-guard";
import type { RelevantChartSlice } from "@/lib/soul/types";

const STAGE_CHART_RULES: Record<ConsultationStage, string> = {
  GREETING: "Do NOT mention lagna, moon sign, houses, dasha, or grahas.",
  UNDERSTANDING: "Do NOT mention chart placements yet. Listen and ask.",
  QUESTIONING: "Do NOT mention chart placements yet. Ask clarifying questions only.",
  ANALYSIS: "Mention chart factors only if directly relevant — one factor maximum.",
  GUIDANCE: "At most one chart factor, woven naturally into guidance.",
  FOLLOWUP: "At most one chart factor if needed. Stay conversational.",
  CRISIS: "No astrology. Safety and compassion only.",
};

const AGENT_PERSONALITY: Record<string, string> = {
  meera: "Calm, compassionate relationship guide — soft, intuitive, never clinical.",
  raghav: "Experienced family elder — respectful, grounded, parivar-first.",
  vikram: "Wise mentor for career and wealth — patient, steady, never corporate or financial-advisor tone.",
  kaal: "Ancient timing astrologer — speak less, be precise, tendencies not exact events.",
  jyoti: "Lifelong spiritual companion — warm, intelligent, remembers the user.",
};

export function buildVoiceReplyHint(language: string): string {
  if (language === "hi") {
    return [
      "VOICE REPLY (spoken aloud): Write the full answer in natural spoken Hindi using Devanagari script only.",
      'Example: "दीपक, सब ठीक है — बताओ, आजकल दिल में क्या चल रहा है?"',
      "Do not use Roman/Latin Hindi (no kya/theek/bata in English letters).",
      "Avoid English except the user's name. No emojis. Short spoken sentences.",
    ].join(" ");
  }

  if (language === "pa") {
    return [
      "VOICE REPLY (spoken aloud): Write in spoken Punjabi using Gurmukhi script.",
      "No Roman Punjabi. No emojis. Short spoken sentences.",
    ].join(" ");
  }

  return [
    "VOICE REPLY (spoken aloud): Clear conversational English with warm Indian tone.",
    "No emojis. Short spoken sentences.",
  ].join(" ");
}

export function buildOrchestrationPrompt(options: {
  state: OrchestrationState;
  chartContext?: Record<string, unknown>;
  language: string;
  userName?: string;
  voiceOutput?: boolean;
  soulProfileBlock?: string;
  knownUserHint?: string;
  soul?: {
    dynamicPersonality: string;
    timeAwareness: string;
    relationshipRecall?: string;
    sacredKnowledge?: string;
    relevantChart?: RelevantChartSlice;
    confidenceHint: string;
    reflectionMode: "ASK" | "ANSWER" | "REFUSE" | "CRISIS";
    voiceHint: string;
  };
}): string {
  const agent = getAgentOrDefault(options.state.agentId);
  const chart = options.chartContext
    ? buildChartContext(undefined, options.chartContext)
    : undefined;

  const soul = options.soul;
  const personality = soul?.dynamicPersonality ?? AGENT_PERSONALITY[agent.id];
  const dedicatedPrompt = getAgentSystemPrompt(agent.id);
  const agentIdentity =
    dedicatedPrompt ?? `You are ${agent.name}. Personality: ${personality}.`;
  const usesDedicatedPrompt = hasDedicatedSystemPrompt(agent.id);

  const chartBlock = soul?.relevantChart
    ? `\nRelevant chart factor (only if stage allows):\n${JSON.stringify(soul.relevantChart.factors, null, 2)}\n${soul.relevantChart.instruction}`
    : chart
      ? `\nChart on file (internal only — do NOT mention yet):\n${JSON.stringify({ name: chart.name }, null, 2)}`
      : "";

  const modeHint =
    soul?.reflectionMode === "ASK"
      ? "THINK first: user feeling, missing info, ask before analyze. Respond with questions only."
      : soul?.reflectionMode === "ANSWER"
        ? "THINK first: enough context exists. One gentle insight maximum."
        : "";

  return [
    options.soulProfileBlock,
    options.knownUserHint,
    agentIdentity,
    usesDedicatedPrompt ? personality : undefined,
    usesDedicatedPrompt ? undefined : `Specialization: ${agent.specialty}.`,
    soul?.voiceHint,
    options.voiceOutput ? buildVoiceReplyHint(options.language) : undefined,
    `Consultation stage: ${options.state.stage}. ${stageMemoryHint(options.state.stage)}`,
    STAGE_CHART_RULES[options.state.stage],
    soul?.confidenceHint,
    modeHint,
    `Active topic: ${options.state.activeTopic}. Stay on this topic unless user clearly changes subject.`,
    `Emotional read: ${options.state.emotion}. ${emotionToneHint(options.state.emotion)}`,
    soul?.timeAwareness,
    soul?.relationshipRecall,
    soul?.sacredKnowledge ? `Sacred knowledge (internal reasoning only): ${soul.sacredKnowledge}` : "",
    `Session memory:\n${memoryContextBlock(options.state.memory, options.userName)}`,
    `Reply in ${options.language}.`,
    options.voiceOutput
      ? "This reply will be read by voice — optimize for speech, not reading."
      : undefined,
    "Rules: 2–4 sentences max, 120 words max, max 2 questions. Plain text only.",
    "Never introduce yourself again. Never repeat your expertise. Never guarantee outcomes.",
    HALLUCINATION_PROMPT_RULE,
    "Ask more than you tell in early stages. Sound like a real Indian astrologer in consultation.",
    "Not ChatGPT. Not customer support. Not Wikipedia. Not a therapist.",
    ASTROLOGY_GUARDRAILS,
    chartBlock,
  ]
    .filter(Boolean)
    .join("\n\n");
}
