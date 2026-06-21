import type { UserContext } from "@/soul";
import {
  hasPartnerContext,
  inferRelationshipState,
  type RelationshipState,
} from "@/soul/relationship-state";

const FORBIDDEN_ASK_PATTERNS: Array<{ pattern: RegExp; topic: string }> = [
  { pattern: /\b(what(?:'s| is) your (?:name|naam))\b/i, topic: "name" },
  { pattern: /\b(tell me your name)\b/i, topic: "name" },
  { pattern: /\b(what(?:'s| is) your (?:birth date|date of birth|dob))\b/i, topic: "birth date" },
  { pattern: /\b(when were you born)\b/i, topic: "birth date" },
  { pattern: /\b(what(?:'s| is) your (?:birth time|time of birth))\b/i, topic: "birth time" },
  { pattern: /\b(what time were you born)\b/i, topic: "birth time" },
  { pattern: /\b(where were you born|birth place|place of birth)\b/i, topic: "birth place" },
  { pattern: /\b(what(?:'s| is) your (?:moon sign|rashi))\b/i, topic: "moon sign" },
  { pattern: /\b(what(?:'s| is) your (?:lagna|ascendant))\b/i, topic: "lagna" },
  { pattern: /\b(what language do you speak)\b/i, topic: "language" },
  { pattern: /\b(hindi or english)\b/i, topic: "language" },
  { pattern: /\b(share your birth details)\b/i, topic: "birth details" },
  { pattern: /\b(need your (?:dob|birth details))\b/i, topic: "birth details" },
];

const PARTNER_ASSUMPTION_PATTERNS: RegExp[] = [
  /\bbetween you two\b/i,
  /\bbetween the two of you\b/i,
  /\byour partner\b/i,
  /\byour (?:boyfriend|girlfriend|spouse|husband|wife)\b/i,
  /\bwhat(?:'s| is) happening between you\b/i,
  /\btell me what(?:'s| is) going on between you\b/i,
  /\bhow (?:is|are) things between you\b/i,
];

export function resolveRelationshipState(context?: UserContext): RelationshipState {
  if (!context) return "UNKNOWN";

  return inferRelationshipState({
    lifeStatus: context.lifeProfile.relationship?.status,
    memoryStatus: context.currentMemory.partnerName
      ? "in a relationship"
      : undefined,
    message: context.currentMemory.currentProblem,
  });
}

export function detectKnownInfoQuestion(reply: string): string | undefined {
  for (const { pattern, topic } of FORBIDDEN_ASK_PATTERNS) {
    if (pattern.test(reply)) {
      return topic;
    }
  }
  return undefined;
}

export function detectPartnerAssumption(
  reply: string,
  context?: UserContext,
): boolean {
  const state = resolveRelationshipState(context);
  if (hasPartnerContext(state)) {
    return false;
  }

  if (state !== "SINGLE" && state !== "DIVORCED" && state !== "WIDOWED") {
    return false;
  }

  return PARTNER_ASSUMPTION_PATTERNS.some((pattern) => pattern.test(reply));
}

export function guardKnownInfoQuestions(
  reply: string,
  context?: UserContext,
): string {
  if (!context) {
    return reply;
  }

  const name = context.soulProfile.basicInfo.name.split(" ")[0];

  if (detectPartnerAssumption(reply, context)) {
    if (context.consultationStage === "GREETING") {
      return `${name}, tell me what's been on your mind lately.`;
    }
    return "Tell me more about what's been on your mind — I'll read it from your chart.";
  }

  const violation = detectKnownInfoQuestion(reply);
  if (!violation) {
    return reply;
  }

  if (context.consultationStage === "GREETING") {
    return `${name}, tell me what's been on your mind lately.`;
  }

  return "Tell me a little more about what's been happening — that will help me guide you properly.";
}

export const KNOWN_INFO_RETRY_HINT =
  "You asked for birth details, name, moon sign, or language — all already on file. If the user is single, do not assume a partner or say 'between you two'. Rewrite without asking for known profile data.";

export function hasKnownInfoViolation(
  reply: string,
  context?: UserContext,
): boolean {
  return Boolean(detectKnownInfoQuestion(reply) || detectPartnerAssumption(reply, context));
}
