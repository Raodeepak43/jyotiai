const MARRIAGE_POSITIVE = /\b(strong marriage|marry soon|good time to marry|favourable.*marriage)\b/i;
const MARRIAGE_NEGATIVE = /\b(avoid marriage|delay marriage|not the time to marry|marriage.*difficult)\b/i;

export function detectContradiction(
  newReply: string,
  lastGuidance?: string,
): string | undefined {
  if (!lastGuidance) {
    return undefined;
  }

  const prevPositive = MARRIAGE_POSITIVE.test(lastGuidance);
  const prevNegative = MARRIAGE_NEGATIVE.test(lastGuidance);
  const nowPositive = MARRIAGE_POSITIVE.test(newReply);
  const nowNegative = MARRIAGE_NEGATIVE.test(newReply);

  if (prevPositive && nowNegative) {
    return "Earlier guidance leaned toward marriage possibility; now caution is needed. Acknowledge the shift gently.";
  }

  if (prevNegative && nowPositive) {
    return "Earlier guidance was cautious about marriage; now a softer opening may exist. Do not contradict without asking what changed.";
  }

  return undefined;
}

export function applyContradictionGuard(
  reply: string,
  lastGuidance?: string,
): string {
  const note = detectContradiction(reply, lastGuidance);
  if (!note) {
    return reply;
  }

  return `${reply} I want to stay consistent with you — has anything changed since we last spoke?`;
}
