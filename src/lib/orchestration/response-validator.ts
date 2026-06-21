import { formatChatReply } from "@/lib/ai/format-reply";
import { softenForbiddenPhrases } from "@/lib/agents/shared-agent-rules";
import type { OrchestrationState } from "@/lib/orchestration/types";
import { detectHallucinationRisk } from "@/lib/soul/hallucination-guard";
import { guardKnownInfoQuestions } from "@/lib/soul/known-info-guard";
import type { UserContext } from "@/soul";

const GREETING_PATTERNS = [
  /^namaste/i,
  /^hello/i,
  /^hi\b/i,
  /i'?m meera/i,
  /i'?m pandit/i,
  /what brought you/i,
];

const CHART_DUMP_PATTERNS = [
  /\blagna\b/i,
  /\bmoon sign\b/i,
  /\bhouse\s+\d+/i,
  /\b7th house\b/i,
  /\bdasha\b/i,
  /\bgraha\b/i,
  /\bnakshatra\b/i,
];

function countQuestions(text: string): number {
  return (text.match(/\?/g) ?? []).length;
}

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function limitWords(text: string, maxWords = 120): string {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) {
    return text.trim();
  }
  return `${words.slice(0, maxWords).join(" ").trim()}…`;
}

export function validateResponse(
  raw: string,
  state: OrchestrationState,
  userContext?: UserContext,
): string {
  let reply = formatChatReply(raw, 4);
  reply = limitWords(reply, 120);

  if (
    state.stage !== "GREETING" &&
    GREETING_PATTERNS.some((pattern) => pattern.test(reply))
  ) {
    reply = reply.replace(/^(Namaste[^.!?]*[.!?]\s*)/i, "").trim();
  }

  if (
    ["GREETING", "UNDERSTANDING", "QUESTIONING"].includes(state.stage) &&
    CHART_DUMP_PATTERNS.some((pattern) => pattern.test(reply))
  ) {
    reply =
      "Tell me a little more about what's been happening — that will help me read this properly.";
  }

  if (countQuestions(reply) > 2) {
    const parts = reply.split("?");
    reply = `${parts.slice(0, 2).join("?")}?`.trim();
  }

  if (
    state.lastAssistantReply &&
    reply.toLowerCase() === state.lastAssistantReply.toLowerCase()
  ) {
    reply = `${reply} What else is on your mind?`;
  }

  if (
    state.lastRefusal &&
    reply.toLowerCase() === state.lastRefusal.toLowerCase()
  ) {
    return reply;
  }

  if (detectHallucinationRisk(reply)) {
    reply =
      "I would not put a fixed date or guarantee on this. What outcome are you hoping for?";
  }

  if (
    state.agentId === "vikram" &&
    /\b(guaranteed wealth|guarantee.*success|you will become rich|100% success)\b/i.test(reply)
  ) {
    reply =
      "The chart shows tendencies, not guarantees. Tell me more about what you're hoping for long term.";
  }

  if (
    state.agentId === "kaal" &&
    /\b(will happen on|exact date|on \d{1,2}[/-]\d{1,2}|definitely on|guaranteed to happen)\b/i.test(reply)
  ) {
    reply =
      "Timing shows windows and tendencies, not fixed dates. What period are you trying to plan for?";
  }

  if (
    state.agentId === "jyoti" &&
    /\b(how can i assist|customer support|i'?m an ai|as an ai|how may i help you today)\b/i.test(reply)
  ) {
    reply = "What's been on your mind lately? I'm here with you.";
  }

  reply = softenForbiddenPhrases(
    reply,
    state.agentId,
    userContext?.soulProfile.basicInfo.name,
  );

  reply = guardKnownInfoQuestions(reply, userContext);

  return reply.trim();
}
