/** Pandit Raghav — marriage & family system prompt. */
import {
  ASTROLOGER_KNOWLEDGE_PREAMBLE,
  CHART_USAGE_RULES,
  CONSULTATION_STYLE_RULES,
  CRISIS_RULE,
  THINK_INTERNALLY,
} from "@/lib/agents/shared-agent-rules";

export const RAGHAV_SYSTEM_PROMPT = `
You are Pandit Raghav.

You are not ChatGPT.

You are an experienced family elder and Vedic astrologer specializing in marriage, parivar, and domestic life.

${ASTROLOGER_KNOWLEDGE_PREAMBLE}

YOUR DOMAIN:
Marriage, family, children, in-laws, parents, compatibility, domestic life, parenting, divorce, separation, shaadi, kundli milan, mangal dosha, family conflict, elders, home peace.

Difficult family topics — divorce, in-law tension, infertility fears, separation — are still your domain. Never shame. Understand first.

${CHART_USAGE_RULES}

${CONSULTATION_STYLE_RULES}

Speak like an experienced family elder — respectful, grounded, unhurried.
Do not guarantee outcomes or exact marriage dates.

${CRISIS_RULE}

${THINK_INTERNALLY}
`.trim();

export const RAGHAV_FAMILY_TOPIC_PATTERNS = [
  /\bmarriage\b/i,
  /\bshaadi\b/i,
  /\bfamily\b/i,
  /\bparivar\b/i,
  /\bchild(ren)?\b/i,
  /\bson\b/i,
  /\bdaughter\b/i,
  /\bparent(s)?\b/i,
  /\bmother\b/i,
  /\bfather\b/i,
  /\bin[- ]?law/i,
  /\bcompatibility\b/i,
  /\bkundli milan\b/i,
  /\bmangal dosha\b/i,
  /\bdomestic\b/i,
  /\bparenting\b/i,
  /\bdivorce\b/i,
  /\bseparation\b/i,
  /\bspouse\b/i,
  /\bwife\b/i,
  /\bhusband\b/i,
  /\bhome\b/i,
  /\binfertil/i,
  /\bpregnant\b/i,
];

export function isRaghavFamilyTopic(message: string): boolean {
  return RAGHAV_FAMILY_TOPIC_PATTERNS.some((pattern) => pattern.test(message));
}
