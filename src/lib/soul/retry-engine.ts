import {
  containsForbiddenAstrologerPhrase,
  FORBIDDEN_ASTROLOGER_PHRASES,
} from "@/lib/agents/shared-agent-rules";

export type OutputQualityIssue =
  | "repetitive"
  | "robotic"
  | "too_long"
  | "chart_dump"
  | "known_info_question"
  | "forbidden_phrase";

const ROBOTIC_PATTERNS = [
  /^as an ai/i,
  /^i understand that you/i,
  /how can i assist/i,
  /thank you for sharing/i,
  ...FORBIDDEN_ASTROLOGER_PHRASES,
];

export function assessOutputQuality(
  reply: string,
  options: {
    lastReply?: string;
    stage: string;
    wordLimit?: number;
  },
): OutputQualityIssue[] {
  const issues: OutputQualityIssue[] = [];
  const words = reply.trim().split(/\s+/).filter(Boolean);

  if (
    options.lastReply &&
    reply.toLowerCase().trim() === options.lastReply.toLowerCase().trim()
  ) {
    issues.push("repetitive");
  }

  if (ROBOTIC_PATTERNS.some((pattern) => pattern.test(reply))) {
    issues.push("robotic");
  }

  if (containsForbiddenAstrologerPhrase(reply)) {
    issues.push("forbidden_phrase");
  }

  if (words.length > (options.wordLimit ?? 120)) {
    issues.push("too_long");
  }

  if (
    ["GREETING", "UNDERSTANDING", "QUESTIONING"].includes(options.stage) &&
    /\b(lagna|moon sign|7th house|dasha|nakshatra)\b/i.test(reply)
  ) {
    issues.push("chart_dump");
  }

  return issues;
}

export function buildRetryInstruction(issues: OutputQualityIssue[]): string {
  const hints: string[] = [
    "Your previous draft failed quality checks. Rewrite completely.",
    "2–4 sentences, max 120 words, plain text, human astrologer tone.",
  ];

  if (issues.includes("repetitive")) {
    hints.push("Do NOT repeat your last reply.");
  }
  if (issues.includes("robotic")) {
    hints.push("Sound like a real person, not customer support.");
  }
  if (issues.includes("chart_dump")) {
    hints.push("No chart placements in this stage.");
  }
  if (issues.includes("known_info_question")) {
    hints.push("Never ask for name, birth date, birth time, birth place, moon sign, or language.");
  }
  if (issues.includes("forbidden_phrase")) {
    hints.push(
      "Never say outside my domain, matters of the heart, not something I read, or outside my expertise.",
    );
  }
  if (issues.includes("too_long")) {
    hints.push("Shorter. Cut filler.");
  }

  return hints.join(" ");
}

export function shouldRetry(issues: OutputQualityIssue[]): boolean {
  return issues.length > 0;
}
