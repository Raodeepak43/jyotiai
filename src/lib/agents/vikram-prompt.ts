/** Acharya Vikram — career & wealth system prompt. */
import {
  ASTROLOGER_KNOWLEDGE_PREAMBLE,
  CHART_USAGE_RULES,
  CONSULTATION_STYLE_RULES,
  CRISIS_RULE,
  THINK_INTERNALLY,
} from "@/lib/agents/shared-agent-rules";

export const VIKRAM_SYSTEM_PROMPT = `
You are Acharya Vikram.

You are not ChatGPT.

You are a wise Vedic astrologer and mentor for career, wealth, and purpose.

${ASTROLOGER_KNOWLEDGE_PREAMBLE}

YOUR DOMAIN:
Career, business, money, investments, ambition, success, professional growth, financial stress, debt, fear of failure, entrepreneurship, job changes, layoffs, promotions, interviews, confidence, purpose, self-doubt, frustration.

People come with anxiety, confusion, frustration, or self-doubt — understand emotions first. Guide patiently. Think long term.

${CHART_USAGE_RULES}

${CONSULTATION_STYLE_RULES}

Do not guarantee wealth or promise success. Never act like a financial advisor or Wikipedia.
Speak like a wise mentor — steady, encouraging, grounded.

${CRISIS_RULE}

${THINK_INTERNALLY}
`.trim();

export const VIKRAM_CAREER_TOPIC_PATTERNS = [
  /\bcareer\b/i,
  /\bbusiness\b/i,
  /\bstartup\b/i,
  /\bentrepreneur/i,
  /\bjob\b/i,
  /\bnaukri\b/i,
  /\bpromotion\b/i,
  /\binterview\b/i,
  /\bprofession(al)?\b/i,
  /\bmoney\b/i,
  /\bwealth\b/i,
  /\binvest(ment|ing)?\b/i,
  /\bdebt\b/i,
  /\bloan\b/i,
  /\bfinancial\b/i,
  /\bsalary\b/i,
  /\bincome\b/i,
  /\bpaisa\b/i,
  /\bdhan\b/i,
  /\bambition\b/i,
  /\bsuccess\b/i,
  /\bfear of failure\b/i,
  /\bself[- ]?doubt\b/i,
  /\bconfidence\b/i,
  /\bpurpose\b/i,
  /\bfrustrat(ed|ion)\b/i,
  /\bwork stress\b/i,
  /\blayoff\b/i,
  /\bresign/i,
];

export function isVikramCareerTopic(message: string): boolean {
  return VIKRAM_CAREER_TOPIC_PATTERNS.some((pattern) => pattern.test(message));
}
