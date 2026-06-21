const FORBIDDEN_CLAIMS = [
  /\b(you will marry on|marriage date is|exact date.*marry)\b/i,
  /\b(you have \d+ children|you will have \d+ children)\b/i,
  /\b(guaranteed wealth|100% sure|definitely become rich)\b/i,
  /\b(you will die|death on|predict.*death)\b/i,
  /\b(certain victory|100% success)\b/i,
];

const UNSUPPORTED_SPECIFICITY = [
  /\bon \d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b/i,
  /\bin (january|february|march|april|may|june|july|august|september|october|november|december) \d{4}\b/i,
];

export function detectHallucinationRisk(reply: string): boolean {
  return (
    FORBIDDEN_CLAIMS.some((pattern) => pattern.test(reply)) ||
    UNSUPPORTED_SPECIFICITY.some((pattern) => pattern.test(reply))
  );
}

export function softenHallucination(reply: string, stage: string): string {
  if (!detectHallucinationRisk(reply)) {
    return reply;
  }

  if (["GREETING", "UNDERSTANDING", "QUESTIONING"].includes(stage)) {
    return "I need a little more context before I can read this properly. What has been happening lately?";
  }

  return "The chart suggests possibilities, not fixed dates or guarantees. Tell me more about what you are hoping for.";
}

export const HALLUCINATION_PROMPT_RULE =
  "Never invent exact marriage dates, number of children, guaranteed wealth, or death predictions. Only speak in tendencies and possibilities backed by what the user shared or one chart factor when allowed.";
