import type { ConsultationStage } from "@/lib/orchestration/types";
import type {
  ConfidenceBand,
  ReflectionResult,
  ResponseMode,
} from "@/orchestrator/reflection-engine/types";

export function getConfidenceBand(confidence: number): ConfidenceBand {
  if (confidence < 30) return "ASK";
  if (confidence < 70) return "BALANCED";
  return "ANALYZE";
}

export function resolveResponseMode(options: {
  reflection: ReflectionResult;
  stage: ConsultationStage;
}): ResponseMode {
  const band = getConfidenceBand(options.reflection.confidence);

  if (options.reflection.reasoning.includes("Crisis detected")) {
    return "CRISIS";
  }

  if (band === "ASK" || options.reflection.shouldAsk) {
    return "ASK";
  }

  if (band === "ANALYZE" && options.reflection.shouldAnswer) {
    return "ANSWER";
  }

  if (band === "BALANCED") {
    if (options.reflection.shouldAnswer && ["ANALYSIS", "GUIDANCE", "FOLLOWUP"].includes(options.stage)) {
      return "ANSWER";
    }
    return options.reflection.shouldAsk ? "ASK" : "ANSWER";
  }

  if (["ANALYSIS", "GUIDANCE", "FOLLOWUP"].includes(options.stage)) {
    return "ANSWER";
  }

  return "ASK";
}

export function confidencePromptHint(confidence: number, mode: ResponseMode): string {
  const band = getConfidenceBand(confidence);

  if (mode === "ASK" || band === "ASK") {
    return `Internal confidence: ${confidence}/100 (0–30 ask zone) — ask 1–2 clarifying questions only. Do not analyze yet.`;
  }

  if (band === "BALANCED") {
    return `Internal confidence: ${confidence}/100 (30–70 balanced) — listen, reflect, one gentle insight max if truly helpful.`;
  }

  return `Internal confidence: ${confidence}/100 (70–100 analyze zone) — enough context for one non-guaranteed insight.`;
}

export function bandLabel(confidence: number): string {
  const band = getConfidenceBand(confidence);
  switch (band) {
    case "ASK":
      return "ask more questions";
    case "BALANCED":
      return "balanced listen and guide";
    case "ANALYZE":
      return "analyze gently";
  }
}
