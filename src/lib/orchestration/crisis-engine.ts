const CRISIS_PATTERNS = [
  /\b(kill myself|suicide|suicidal|end my life|want to die|don't want to live|do not want to live)\b/i,
  /\b(self harm|self-harm|hurt myself|cut myself|end it all)\b/i,
  /\b(no reason to live|better off dead|give up on life)\b/i,
  /\b(hopeless|no hope left|can't go on|cannot go on)\b/i,
  /\b(in danger|being abused|abusing me|hit me|beat me)\b/i,
];

export function detectCrisis(message: string): boolean {
  return CRISIS_PATTERNS.some((pattern) => pattern.test(message));
}

export function buildCrisisResponse(userName?: string): string {
  const name = userName?.trim();
  const prefix = name ? `${name}, ` : "";

  return `${prefix}I hear how much pain you're in, and I'm glad you said something. Your safety matters more than any chart reading right now. Please reach someone you trust, or call a local crisis helpline — in India you can dial 9152987821 (iCall) or 112 in an emergency. You don't have to carry this alone.`;
}
