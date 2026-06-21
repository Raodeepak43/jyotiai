export type RelationshipState =
  | "SINGLE"
  | "DATING"
  | "MARRIED"
  | "DIVORCED"
  | "SEPARATED"
  | "WIDOWED"
  | "UNKNOWN";

const SINGLE_SIGNALS =
  /\b(single|unmarried|not dating|no (?:boyfriend|girlfriend|partner)|currently single|akela|akeli)\b/i;
const DATING_SIGNALS =
  /\b(dating|seeing someone|in a relationship|boyfriend|girlfriend|partner)\b/i;
const MARRIED_SIGNALS = /\b(married|wife|husband|spouse|shaadi)\b/i;
const DIVORCED_SIGNALS = /\b(divorced|divorce)\b/i;
const SEPARATED_SIGNALS = /\b(separated|separation)\b/i;
const WIDOWED_SIGNALS = /\b(widow|widowed|widower)\b/i;

export function inferRelationshipState(input: {
  lifeStatus?: string;
  memoryStatus?: string;
  message?: string;
}): RelationshipState {
  const text = [input.lifeStatus, input.memoryStatus, input.message]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (!text.trim()) return "UNKNOWN";
  if (WIDOWED_SIGNALS.test(text)) return "WIDOWED";
  if (DIVORCED_SIGNALS.test(text)) return "DIVORCED";
  if (SEPARATED_SIGNALS.test(text)) return "SEPARATED";
  if (MARRIED_SIGNALS.test(text)) return "MARRIED";
  if (SINGLE_SIGNALS.test(text)) return "SINGLE";
  if (DATING_SIGNALS.test(text)) return "DATING";

  return "UNKNOWN";
}

export function hasPartnerContext(state: RelationshipState): boolean {
  return state === "DATING" || state === "MARRIED" || state === "SEPARATED";
}

export function relationshipStatePromptLine(state: RelationshipState): string {
  switch (state) {
    case "SINGLE":
      return "Relationship state: SINGLE — do not assume a partner exists. Never say 'between you two' or ask about 'your partner' unless they mention one.";
    case "DATING":
      return "Relationship state: DATING — a partner may exist; use their name if known.";
    case "MARRIED":
      return "Relationship state: MARRIED — spouse/partner context is valid.";
    case "DIVORCED":
    case "SEPARATED":
    case "WIDOWED":
      return `Relationship state: ${state} — be sensitive; do not assume a current partner.`;
    default:
      return "Relationship state: unknown — do not assume a partner until clarified.";
  }
}
