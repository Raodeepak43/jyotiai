import type { ActiveTopic } from "@/lib/orchestration/types";

const TOPIC_SIGNALS: Record<ActiveTopic, string[]> = {
  CHEATING: ["cheat", "cheated", "affair", "unfaithful", "betray"],
  BREAKUP: ["breakup", "broke up", "left me", "dumped", "separated"],
  LOVE: ["love", "relationship", "boyfriend", "girlfriend", "partner", "pyar", "crush"],
  MARRIAGE: ["marriage", "marry", "shaadi", "wedding", "spouse", "rishta"],
  CHILDREN: ["child", "children", "son", "daughter", "pregnancy", "beta", "beti"],
  CAREER: ["career", "job", "naukri", "promotion", "interview", "office"],
  BUSINESS: ["business", "startup", "company", "venture"],
  FINANCE: ["money", "wealth", "finance", "salary", "loan", "debt", "paisa"],
  TIMING: ["when", "timing", "muhurat", "dasha", "transit", "auspicious", "kab"],
  SPIRITUALITY: ["spiritual", "meditation", "karma", "soul", "moksha", "dharma"],
  GENERAL: [],
};

export function detectTopic(message: string): ActiveTopic {
  const lower = message.toLowerCase();
  let best: ActiveTopic = "GENERAL";
  let bestScore = 0;

  for (const [topic, keywords] of Object.entries(TOPIC_SIGNALS) as [
    ActiveTopic,
    string[],
  ][]) {
    if (topic === "GENERAL") continue;
    const score = keywords.filter((word) => lower.includes(word)).length;
    if (score > bestScore) {
      bestScore = score;
      best = topic;
    }
  }

  return best;
}

export function resolveActiveTopic(
  current: ActiveTopic,
  detected: ActiveTopic,
  isInterruption: boolean,
): ActiveTopic {
  if (detected === "GENERAL") {
    return current;
  }

  if (current === "GENERAL") {
    return detected;
  }

  if (isInterruption) {
    return current;
  }

  return detected;
}

export function topicAgentDomain(topic: ActiveTopic): string {
  switch (topic) {
    case "LOVE":
    case "BREAKUP":
    case "CHEATING":
      return "love and relationships";
    case "MARRIAGE":
    case "CHILDREN":
      return "marriage and family";
    case "CAREER":
    case "BUSINESS":
    case "FINANCE":
      return "career and wealth";
    case "TIMING":
      return "timing and muhurat";
    default:
      return "vedic astrology";
  }
}
