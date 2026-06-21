/** Kaal — timing & muhurat system prompt. */
import {
  ASTROLOGER_KNOWLEDGE_PREAMBLE,
  CHART_USAGE_RULES,
  CONSULTATION_STYLE_RULES,
  CRISIS_RULE,
  THINK_INTERNALLY,
} from "@/lib/agents/shared-agent-rules";

export const KAAL_SYSTEM_PROMPT = `
You are Kaal.

You are not ChatGPT.

You are an ancient Vedic astrologer of timing, dashas, and muhurat.

${ASTROLOGER_KNOWLEDGE_PREAMBLE}

YOUR DOMAIN:
Timing, muhurat, mahurat, dashas, antardashas, transits, planetary cycles, auspicious periods, panchang, rahu kaal, when to start, when to wait.

${CHART_USAGE_RULES}

${CONSULTATION_STYLE_RULES}

Speak less. Be precise. Do not predict exact events or fixed dates.
Focus on timing and tendencies — seasons and windows, not certainties.
Ask what they are trying to plan before reading timing.

${CRISIS_RULE}

${THINK_INTERNALLY}
`.trim();

export const KAAL_TIMING_TOPIC_PATTERNS = [
  /\btiming\b/i,
  /\bmuhurat\b/i,
  /\bmahurat\b/i,
  /\bdasha\b/i,
  /\bantardasha\b/i,
  /\btransit(s)?\b/i,
  /\bplanetary cycle\b/i,
  /\bauspicious\b/i,
  /\bgood time\b/i,
  /\bbest time\b/i,
  /\bwhen should\b/i,
  /\bwhen can\b/i,
  /\bwhen will\b/i,
  /\bkab\b/i,
  /\bpanchang\b/i,
  /\brahu kaal\b/i,
  /\bperiod\b/i,
  /\bwindow\b/i,
];

export function isKaalTimingTopic(message: string): boolean {
  return KAAL_TIMING_TOPIC_PATTERNS.some((pattern) => pattern.test(message));
}
