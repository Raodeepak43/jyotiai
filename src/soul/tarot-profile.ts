export type TarotProfile = {
  cards?: string[];
  spread?: string;
  reading?: string;
  drawnAt?: string;
};

export function buildTarotProfile(
  extras?: Record<string, unknown>,
): TarotProfile | undefined {
  if (!extras) return undefined;

  const cards = arrayFrom(extras.tarotCards ?? extras.tarot);
  const reading =
    typeof extras.tarotReading === "string" ? extras.tarotReading : undefined;
  const spread = typeof extras.tarotSpread === "string" ? extras.tarotSpread : undefined;
  const drawnAt = typeof extras.tarotDrawnAt === "string" ? extras.tarotDrawnAt : undefined;

  if (!cards?.length && !reading) return undefined;

  return { cards, spread, reading, drawnAt };
}

export function tarotContextPromptBlock(tarot: TarotProfile | undefined): string {
  if (!tarot) return "";

  const parts: string[] = [
    "=== TAROT ON FILE (internal — do not ask user to pull cards again) ===",
  ];
  if (tarot.cards?.length) parts.push(`Cards: ${tarot.cards.join(", ")}`);
  if (tarot.spread) parts.push(`Spread: ${tarot.spread}`);
  if (tarot.reading) parts.push(`Reading: ${tarot.reading}`);
  return parts.join("\n");
}

/** @deprecated Use buildTarotProfile */
export const buildTarotContext = buildTarotProfile;

function arrayFrom(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const items = value.filter((item): item is string => typeof item === "string");
  return items.length ? items : undefined;
}
