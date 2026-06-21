import Anthropic from "@anthropic-ai/sdk";
import { buildChartContext } from "@/lib/ai/chart-context";
import {
  getAgentDomainPrompt,
} from "@/lib/intent/router";
import { formatChatReply } from "@/lib/ai/format-reply";
import {
  ASTROLOGY_GUARDRAILS,
  CONSULTATION_STYLE_GUARDRAILS,
} from "@/lib/astrology/guardrails";
import type { AgentConfig } from "@/lib/agents";
import { log } from "@/lib/observability/logger";
import type { ChartSummary } from "@/lib/types/app";

const MODEL = "claude-sonnet-4-6";

let client: Anthropic | null = null;

function getClient(): Anthropic {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY is not configured");
  }

  if (!client) {
    client = new Anthropic({ apiKey });
  }

  return client;
}

export function buildAgentSystemPrompt(
  agent: AgentConfig,
  options?: {
    chartContext?: ChartSummary | Record<string, unknown>;
    language?: string;
  },
): string {
  const language = options?.language ?? "en";
  const chart = options?.chartContext
    ? buildChartContext(undefined, options.chartContext as Record<string, unknown>)
    : undefined;
  const chartBlock = chart
    ? `\n\nUser kundli on file (read internally — do NOT recite lagna, moon sign, houses, or grahas unless directly relevant to what the user just asked):\n${JSON.stringify(chart, null, 2)}`
    : "";

  return [
    agent.systemPrompt,
    getAgentDomainPrompt(agent.id),
    `Reply in the user's language (${language}).`,
    CONSULTATION_STYLE_GUARDRAILS,
    ASTROLOGY_GUARDRAILS,
    chartBlock,
  ]
    .filter(Boolean)
    .join("\n\n");
}

export async function generateReading(
  systemPrompt: string,
  userMessage: string,
  history: Array<{ role: "user" | "assistant"; content: string }> = [],
): Promise<string> {
  const prior = history.slice(-8).map((turn) => ({
    role: turn.role,
    content: turn.content,
  }));

  const response = await getClient().messages.create({
    model: MODEL,
    max_tokens: 180,
    system: systemPrompt,
    messages: [...prior, { role: "user", content: userMessage }],
  });

  const textBlock = response.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    log.claude("empty_response", { model: MODEL });
    throw new Error("Claude returned no text response");
  }

  return formatChatReply(textBlock.text);
}

export async function generatePanelReading(
  question: string,
  chartContext?: ChartSummary | Record<string, unknown>,
  language = "en",
): Promise<{
  agents: Array<{ name: string; opinion: string }>;
  consensus: string;
  confidence?: number;
}> {
  const chart = chartContext
    ? buildChartContext(undefined, chartContext as Record<string, unknown>)
    : undefined;
  const chartBlock = chart
    ? `\nUser kundli (already on file):\n${JSON.stringify(chart, null, 2)}`
    : "";

  const systemPrompt = [
    "You are the JyotiAI panel orchestrator.",
    "Step 1 — Meera (love), Pandit Raghav (marriage/family), Kaal (timing) each give ONE brief view (max 2 sentences).",
    "Step 2 — Find consensus: where they agree and where they differ.",
    "Step 3 — Final verdict: one balanced answer (max 2 sentences). No guaranteed outcomes.",
    `Reply in ${language}.`,
    CONSULTATION_STYLE_GUARDRAILS,
    ASTROLOGY_GUARDRAILS,
    chartBlock,
    'Return ONLY valid JSON: {"agents":[{"name":"Meera|Raghav|Kaal","opinion":"..."}],"consensus":"summary","confidence":0-100}',
  ].join("\n\n");

  const raw = await generateReading(systemPrompt, question);
  const jsonMatch = raw.match(/\{[\s\S]*\}/);

  if (!jsonMatch) {
    return {
      agents: [],
      consensus: formatChatReply(raw),
      confidence: 0,
    };
  }

  let parsed: {
    agents?: Array<{ name?: string; opinion?: string; reply?: string }>;
    consensus?: string;
    verdict?: string;
    confidence?: number;
  };

  try {
    parsed = JSON.parse(jsonMatch[0]) as typeof parsed;
  } catch {
    return {
      agents: [],
      consensus: "",
      confidence: 0,
    };
  }

  const agents = (parsed.agents ?? [])
    .filter((agent) => agent.name && (agent.opinion || agent.reply))
    .map((agent) => ({
      name: agent.name as string,
      opinion: formatChatReply((agent.opinion ?? agent.reply) as string),
    }));

  const consensus = formatChatReply(
    (parsed.consensus ?? parsed.verdict ?? "").trim(),
  );

  return {
    agents,
    consensus,
    confidence:
      typeof parsed.confidence === "number" ? parsed.confidence : undefined,
  };
}
