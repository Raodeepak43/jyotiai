import type { ActiveTopic } from "@/lib/orchestration/types";
import type { RelationshipMemory } from "@/lib/orchestration/types";

export function extractRelationshipMemory(
  message: string,
  topic: ActiveTopic,
): Partial<RelationshipMemory> {
  const updates: Partial<RelationshipMemory> = {};
  const lower = message.toLowerCase();

  const partnerNamed = message.match(
    /\b(?:my\s+(?:girlfriend|boyfriend|partner|wife|husband)\s+)([A-Z][a-z]+)/,
  );
  const namedPartner = message.match(
    /\b(?:her name is|his name is|she is|he is)\s+([A-Z][a-z]+)/i,
  );
  if (partnerNamed?.[1]) updates.partnerName = partnerNamed[1];
  if (namedPartner?.[1]) updates.partnerName = namedPartner[1];

  const duration = message.match(
    /\b(\d+\s*(?:year|years|month|months|saal|mahine))\b/i,
  );
  if (duration) updates.relationshipDuration = duration[0];

  if (/\b(married|marriage|wife|husband|spouse)\b/i.test(lower)) {
    updates.maritalStatus = "married";
  } else if (/\b(single|unmarried|not dating|currently single)\b/i.test(lower)) {
    updates.maritalStatus = "single";
  } else if (/\b(dating|boyfriend|girlfriend|seeing someone)\b/i.test(lower)) {
    updates.maritalStatus = "dating";
  }

  if (/\b(son|daughter|child|children|beta|beti|pregnant)\b/i.test(lower)) {
    updates.children = "children or family planning mentioned";
  }

  if (/\b(business|startup|company|shop)\b/i.test(lower)) {
    updates.business = message.slice(0, 100);
  }

  if (/\b(career|job|promotion|naukri|profession)\b/i.test(lower)) {
    updates.careerGoal = message.slice(0, 100);
  }

  if (topic === "CHEATING" || /\bcheat/i.test(lower)) {
    updates.previousReadings = ["relationship trust issue"];
  }

  return updates;
}

export function mergeRelationshipMemory(
  current: RelationshipMemory,
  updates: Partial<RelationshipMemory>,
): RelationshipMemory {
  return {
    ...current,
    ...updates,
    previousReadings: [
      ...new Set([...current.previousReadings, ...(updates.previousReadings ?? [])]),
    ].slice(-6),
  };
}

export function buildRelationshipRecall(
  relationship: RelationshipMemory,
  userName?: string,
): string | undefined {
  const lines: string[] = [];

  if (relationship.partnerName) {
    lines.push(
      `If natural, you may reference ${relationship.partnerName} by name — e.g. "Last time you mentioned ${relationship.partnerName}…"`,
    );
  }

  if (relationship.relationshipDuration) {
    lines.push(`Duration on record: ${relationship.relationshipDuration}.`);
  }

  if (relationship.previousReadings.length) {
    lines.push(
      `Prior concern noted: ${relationship.previousReadings.at(-1)}. Do not contradict without asking.`,
    );
  }

  if (userName && lines.length) {
    lines.unshift(`User name: ${userName}.`);
  }

  return lines.length ? lines.join(" ") : undefined;
}
