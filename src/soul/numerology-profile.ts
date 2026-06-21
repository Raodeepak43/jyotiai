export type NumerologyProfile = {
  lifePath?: number;
  destiny?: number;
  soulUrge?: number;
  summary?: string;
};

export function buildNumerologyProfile(
  extras?: Record<string, unknown>,
): NumerologyProfile | undefined {
  if (!extras) return undefined;

  const summary =
    typeof extras.numerology === "string" ? extras.numerology : undefined;
  const lifePath = numberFrom(extras.lifePath ?? extras.numerologyLifePath);
  const destiny = numberFrom(extras.destiny ?? extras.numerologyDestiny);
  const soulUrge = numberFrom(extras.soulUrge ?? extras.numerologySoulUrge);

  if (!summary && lifePath === undefined && destiny === undefined) {
    return undefined;
  }

  return { lifePath, destiny, soulUrge, summary };
}

export function numerologyContextPromptBlock(
  numerology: NumerologyProfile | undefined,
): string {
  if (!numerology) return "";

  const parts: string[] = ["=== NUMEROLOGY ON FILE (internal) ==="];
  if (numerology.lifePath !== undefined) parts.push(`Life path: ${numerology.lifePath}`);
  if (numerology.destiny !== undefined) parts.push(`Destiny: ${numerology.destiny}`);
  if (numerology.soulUrge !== undefined) parts.push(`Soul urge: ${numerology.soulUrge}`);
  if (numerology.summary) parts.push(numerology.summary);
  return parts.join("\n");
}

/** @deprecated Use buildNumerologyProfile */
export const buildNumerologyContext = buildNumerologyProfile;

function numberFrom(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  return undefined;
}
