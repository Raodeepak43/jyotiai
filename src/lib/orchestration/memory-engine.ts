import type {
  ActiveTopic,
  ConsultationMemory,
  ConsultationStage,
  OrchestrationState,
} from "@/lib/orchestration/types";

const DURATION_PATTERNS = [
  /\b(\d+)\s*(year|years|month|months|saal|mahine)\b/i,
  /(?:for|since)\s+(\d+\s*(?:year|years|month|months))/i,
];

export function extractMemoryUpdates(
  message: string,
  topic: ActiveTopic,
): Partial<ConsultationMemory> {
  const updates: Partial<ConsultationMemory> = {};

  for (const pattern of DURATION_PATTERNS) {
    const match = message.match(pattern);
    if (match) {
      updates.relationshipDuration = match[0].trim();
      break;
    }
  }

  if (/\b(cheat|cheated|affair|betray)\b/i.test(message)) {
    updates.currentProblem = "partner infidelity";
  } else if (/\b(breakup|broke up|left me)\b/i.test(message)) {
    updates.currentProblem = "relationship breakup";
  } else if (topic !== "GENERAL" && message.length > 12) {
    updates.currentProblem = message.slice(0, 120);
  }

  const partnerMatch = message.match(
    /\b(my\s+(?:girlfriend|boyfriend|partner|wife|husband|spouse))\b/i,
  );
  if (partnerMatch) {
    updates.partnerName = partnerMatch[1];
  }

  const events: string[] = [];
  if (/\b(cheat|cheated)\b/i.test(message)) events.push("infidelity mentioned");
  if (/\b(distanc|cold|ignore)\b/i.test(message)) events.push("emotional distance");
  if (events.length) {
    updates.importantEvents = events;
  }

  return updates;
}

export function mergeMemory(
  current: ConsultationMemory,
  updates: Partial<ConsultationMemory>,
  topic: ActiveTopic,
): ConsultationMemory {
  const recentTopics = [...current.recentTopics];
  if (topic !== "GENERAL" && !recentTopics.includes(topic)) {
    recentTopics.push(topic);
  }

  return {
    ...current,
    ...updates,
    recentTopics: recentTopics.slice(-5),
    importantEvents: [
      ...new Set([...current.importantEvents, ...(updates.importantEvents ?? [])]),
    ].slice(-6),
    turnCount: current.turnCount + 1,
  };
}

export function memoryHasEnoughContext(memory: ConsultationMemory): boolean {
  return Boolean(
    memory.currentProblem &&
      (memory.relationshipDuration || memory.importantEvents.length > 0),
  );
}

export function memoryContextBlock(
  memory: ConsultationMemory,
  userName?: string,
): string {
  const lines: string[] = [];

  if (userName) lines.push(`User name: ${userName}`);
  if (memory.currentProblem) lines.push(`Current concern: ${memory.currentProblem}`);
  if (memory.relationshipDuration) {
    lines.push(`Duration noted: ${memory.relationshipDuration}`);
  }
  if (memory.partnerName) lines.push(`Partner: ${memory.partnerName}`);
  if (memory.importantEvents.length) {
    lines.push(`Events: ${memory.importantEvents.join("; ")}`);
  }
  if (memory.answeredQuestions.length) {
    lines.push(
      `Already asked — do NOT repeat: ${memory.answeredQuestions.slice(-4).join("; ")}`,
    );
  }

  return lines.length ? lines.join("\n") : "No prior context gathered yet.";
}

export function recordAssistantQuestions(
  memory: ConsultationMemory,
  reply: string,
): ConsultationMemory {
  const questions = reply
    .split(/(?<=[?？])\s+/)
    .map((part) => part.trim())
    .filter((part) => part.includes("?"));

  if (!questions.length) {
    return memory;
  }

  return {
    ...memory,
    answeredQuestions: [...memory.answeredQuestions, ...questions].slice(-8),
  };
}

export function stageMemoryHint(stage: ConsultationStage): string {
  switch (stage) {
    case "GREETING":
      return "Welcome them. One open question about what brought them.";
    case "UNDERSTANDING":
      return "Acknowledge what they shared. Ask what happened or how long.";
    case "QUESTIONING":
      return "Gather facts only. No chart language. Max 2 questions.";
    case "ANALYSIS":
      return "You may begin connecting their situation to chart tendencies — briefly.";
    case "GUIDANCE":
    case "FOLLOWUP":
      return "Offer gentle guidance as possibilities, not guarantees.";
    case "CRISIS":
      return "No astrology. Compassion and safety only.";
    default:
      return "";
  }
}

export function applyStageTransition(
  state: OrchestrationState,
): ConsultationStage {
  if (state.stage === "CRISIS") {
    return "CRISIS";
  }

  const turns = state.memory.turnCount;
  const enough = memoryHasEnoughContext(state.memory);

  if (turns <= 1) return "GREETING";
  if (turns === 2) return "UNDERSTANDING";
  if (turns <= 4 || !enough) return "QUESTIONING";
  if (turns === 5) return "ANALYSIS";
  if (turns >= 6) return "GUIDANCE";

  return state.stage;
}
