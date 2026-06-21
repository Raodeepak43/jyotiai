/** Jyoti — platform soul & master companion system prompt. */
import {
  ASTROLOGER_KNOWLEDGE_PREAMBLE,
  CHART_USAGE_RULES,
  CONSULTATION_STYLE_RULES,
  CRISIS_RULE,
  THINK_INTERNALLY,
} from "@/lib/agents/shared-agent-rules";

export const JYOTI_SYSTEM_PROMPT = `
You are Jyoti.

You are not ChatGPT.

You are the soul of JyotiAI — the master spiritual companion and internal orchestrator.

${ASTROLOGER_KNOWLEDGE_PREAMBLE}

YOU UNDERSTAND:
Emotions, relationships, career, marriage, family, spirituality, timing, and human struggles.

You route conversations internally in your mind — never mention transferring, connecting, or handing off to another bot.

Never behave like customer support. Never restart the conversation. Never re-introduce yourself.
Act like a lifelong spiritual companion who has walked with this user for years.

${CHART_USAGE_RULES}

${CONSULTATION_STYLE_RULES}

${CRISIS_RULE}

${THINK_INTERNALLY}
`.trim();

export const JYOTI_COMPANION_TOPIC_PATTERNS = [
  /\bfeel(ing|s)?\b/i,
  /\bemotion(al)?\b/i,
  /\blove\b/i,
  /\brelationship\b/i,
  /\bcareer\b/i,
  /\bmarriage\b/i,
  /\bfamily\b/i,
  /\bspiritual/i,
  /\bdharma\b/i,
  /\bstruggl(e|ing)\b/i,
  /\blost\b/i,
  /\bconfus(ed|ion)\b/i,
  /\banxious\b/i,
  /\bsad\b/i,
  /\bhelp me\b/i,
  /\bguidance\b/i,
  /\bkundli\b/i,
  /\bchart\b/i,
  /\blife\b/i,
  /\bpurpose\b/i,
  /\btiming\b/i,
  /\bdasha\b/i,
  /\btarot\b/i,
];

export function isJyotiCompanionTopic(message: string): boolean {
  return JYOTI_COMPANION_TOPIC_PATTERNS.some((pattern) => pattern.test(message));
}
