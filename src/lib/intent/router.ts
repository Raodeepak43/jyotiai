import type { AgentId } from "@/lib/agents";
import { getAgentOrDefault } from "@/lib/agents";
import { isJyotiCompanionTopic } from "@/lib/agents/jyoti-prompt";
import { isKaalTimingTopic } from "@/lib/agents/kaal-prompt";
import { isMeeraRelationshipTopic } from "@/lib/agents/meera-prompt";
import { isRaghavFamilyTopic } from "@/lib/agents/raghav-prompt";
import { isVikramCareerTopic } from "@/lib/agents/vikram-prompt";
import { hasDedicatedSystemPrompt } from "@/lib/agents/agent-prompts";
import type { Intent, IntentClassification } from "@/lib/intent/types";

type KeywordRule = {
  intent: Intent;
  keywords: string[];
  weight?: number;
};

const KEYWORD_RULES: KeywordRule[] = [
  {
    intent: "math",
    keywords: [
      "calculate",
      "equation",
      "algebra",
      "geometry",
      "multiply",
      "divide",
      "plus",
      "minus",
      "square root",
      "percentage",
      "sum of",
      "times",
    ],
    weight: 2,
  },
  {
    intent: "technology",
    keywords: [
      "api",
      "javascript",
      "typescript",
      "python",
      "programming",
      "software",
      "computer",
      "code",
      "coding",
      "database",
      "server",
      "cloud",
      "github",
      "react",
      "nextjs",
      "firebase",
      "internet",
      "website",
      "app development",
      "machine learning",
      "ai model",
      "llm",
    ],
    weight: 2,
  },
  {
    intent: "weather",
    keywords: [
      "weather",
      "rain",
      "temperature",
      "forecast",
      "humidity",
      "mausam",
      "barish",
      "climate",
    ],
    weight: 2,
  },
  {
    intent: "health",
    keywords: [
      "headache",
      "fever",
      "medicine",
      "doctor",
      "hospital",
      "symptom",
      "diagnosis",
      "illness",
      "disease",
      "pain",
      "cancer",
      "diabetes",
      "treatment",
      "therapy",
      "mental health",
      "depression",
      "anxiety disorder",
    ],
    weight: 2,
  },
  {
    intent: "love",
    keywords: [
      "love",
      "pyar",
      "prem",
      "romance",
      "crush",
      "boyfriend",
      "girlfriend",
      "partner",
      "dating",
      "breakup",
      "compatibility",
      "attraction",
      "relationship",
      "rishta",
      "dil",
      "cheating",
      "cheated",
      "affair",
      "betrayal",
      "intimacy",
      "trust",
      "jealous",
      "jealousy",
      "lonely",
      "loneliness",
      "heartbreak",
      "reconciliation",
      "ex boyfriend",
      "ex girlfriend",
      "guilt",
      "sex life",
      "emotional pain",
    ],
  },
  {
    intent: "marriage",
    keywords: [
      "marriage",
      "marry",
      "shaadi",
      "wedding",
      "spouse",
      "husband",
      "wife",
      "in-laws",
      "mangal dosha",
      "kundli milan",
      "matchmaking",
      "proposal",
      "vivah",
      "parenting",
      "divorce",
      "separation",
      "domestic",
      "compatibility",
    ],
  },
  {
    intent: "family",
    keywords: [
      "family",
      "parent",
      "parents",
      "mother",
      "father",
      "child",
      "son",
      "daughter",
      "sibling",
      "brother",
      "sister",
      "in law",
      "in-laws",
      "parivar",
      "beta",
      "beti",
      "parenting",
      "domestic",
      "home life",
    ],
  },
  {
    intent: "career",
    keywords: [
      "career",
      "job",
      "naukri",
      "promotion",
      "office",
      "business",
      "startup",
      "profession",
      "work",
      "interview",
      "study",
      "exam",
      "education",
      "college",
      "ambition",
      "entrepreneur",
      "entrepreneurship",
      "self doubt",
      "self-doubt",
      "fear of failure",
      "confidence",
      "purpose",
      "layoff",
      "resign",
      "job change",
    ],
  },
  {
    intent: "finance",
    keywords: [
      "money",
      "finance",
      "wealth",
      "salary",
      "income",
      "investment",
      "investments",
      "stock",
      "loan",
      "debt",
      "property",
      "financial",
      "financial stress",
      "paisa",
      "dhan",
      "success",
    ],
  },
  {
    intent: "timing",
    keywords: [
      "timing",
      "muhurat",
      "mahurat",
      "transit",
      "dasha",
      "when should",
      "when will",
      "when can",
      "auspicious",
      "good time",
      "best date",
      "kab",
      "panchang",
      "rahu kaal",
      "antardasha",
      "planetary cycle",
      "auspicious period",
      "favourable time",
    ],
  },
  {
    intent: "emotional_support",
    keywords: [
      "feel sad",
      "feeling low",
      "lonely",
      "heartbroken",
      "stressed",
      "anxious",
      "worried",
      "confused",
      "support",
      "help me cope",
      "overwhelmed",
      "upset",
      "crying",
    ],
  },
  {
    intent: "general_knowledge",
    keywords: [
      "what is",
      "who is",
      "who was",
      "define",
      "meaning of",
      "history of",
      "capital of",
      "explain",
      "tell me about",
    ],
    weight: 1,
  },
];

const MATH_PATTERNS = [
  /\d+\s*[\*x×]\s*\d+/i,
  /\d+\s*[+\-\/]\s*\d+/,
  /\b\d+\s*(plus|minus|times|divided by)\s*\d+\b/i,
  /^[\d\s+\-*/().=x×]+$/,
];

const ASTROLOGY_CONTEXT = [
  "kundli",
  "chart",
  "lagna",
  "moon",
  "graha",
  "planet",
  "house",
  "nakshatra",
  "raashi",
  "dasha",
  "transit",
  "jyotish",
  "astrology",
  "horoscope",
];

const NON_ASTROLOGY_INTENTS = new Set<Intent>([
  "math",
  "technology",
  "weather",
  "general_knowledge",
]);

const CONVERSATION_META_PATTERNS = [
  /^(hi|hello|hey|namaste|thanks|thank you|dhanyavad|shukriya|ok|okay|yes|no)\b/i,
  /\b(talk|speak|reply|respond)\b.*\b(hindi|english|punjabi|pa|en)\b/i,
  /\b(hindi|english|punjabi)\s*(mein|me|main)\b/i,
  /^who are you\b/i,
  /^what can you do\b/i,
];

export const AGENT_INTENTS: Record<AgentId, Intent[]> = {
  meera: ["love", "emotional_support"],
  raghav: ["marriage", "family"],
  vikram: ["career", "finance"],
  kaal: ["timing"],
  jyoti: [],
};

const INTENT_TO_AGENT: Record<Intent, AgentId> = {
  love: "meera",
  emotional_support: "meera",
  marriage: "raghav",
  family: "raghav",
  career: "vikram",
  finance: "vikram",
  timing: "kaal",
  general_knowledge: "jyoti",
  math: "jyoti",
  technology: "jyoti",
  health: "jyoti",
  weather: "jyoti",
  other: "jyoti",
};

const AGENT_BOUNDARY_REFUSAL: Record<AgentId, string> = {
  meera:
    "🙏 That one's not really about the heart. Tell me what's been on your mind in love lately.",
  raghav:
    "🙏 Let's talk about home and parivar. What's the situation in your marriage or family?",
  vikram:
    "🙏 Let's talk about your career or dhan. What's happening at work or with money?",
  kaal:
    "🙏 Tell me what you're trying to plan — I'll look at the timing with you.",
  jyoti:
    "🙏 Let's come back to your life — love, work, family, or what you're feeling.",
};

const MATH_REFUSAL: Partial<Record<AgentId, string>> = {
  meera:
    "🙏 I don't do arithmetic. Tell me what's weighing on your heart — I'll read that through your chart.",
  raghav:
    "🙏 Numbers aren't my dharma. Ask me about marriage or family — what's the situation?",
  vikram:
    "🙏 I don't do arithmetic. What's happening with your career or finances that you'd like guidance on?",
  kaal:
    "🙏 I read timing, not sums. What are you planning — I'll look at the muhurat.",
  jyoti:
    "🙏 I'm not a calculator. What does your chart need to speak to today?",
};

function normalizeMessage(message: string): string {
  return message.trim().toLowerCase().replace(/\s+/g, " ");
}

function hasAstrologyContext(message: string): boolean {
  const lower = normalizeMessage(message);
  return ASTROLOGY_CONTEXT.some((term) => lower.includes(term));
}

export function isConversationMeta(message: string): boolean {
  const trimmed = message.trim();
  if (trimmed.length <= 2) {
    return true;
  }

  return CONVERSATION_META_PATTERNS.some((pattern) => pattern.test(trimmed));
}

function scoreMath(message: string): number {
  const lower = normalizeMessage(message);
  if (MATH_PATTERNS.some((pattern) => pattern.test(lower))) {
    return 6;
  }

  if (/\b\d+\b/.test(lower) && /\b(what is|tell me|solve|answer)\b/.test(lower)) {
    return 4;
  }

  return 0;
}

export function classifyIntent(message: string): IntentClassification {
  const lower = normalizeMessage(message);
  const scores = new Map<Intent, number>();

  for (const rule of KEYWORD_RULES) {
    const weight = rule.weight ?? 1;
    for (const keyword of rule.keywords) {
      if (lower.includes(keyword)) {
        scores.set(rule.intent, (scores.get(rule.intent) ?? 0) + weight);
      }
    }
  }

  const mathScore = scoreMath(message);
  if (mathScore > 0) {
    scores.set("math", Math.max(scores.get("math") ?? 0, mathScore));
  }

  if (/\bapi\b/.test(lower)) {
    scores.set("technology", (scores.get("technology") ?? 0) + 5);
  }

  if (hasAstrologyContext(message)) {
    scores.set("math", (scores.get("math") ?? 0) - 3);
    scores.set("technology", (scores.get("technology") ?? 0) - 3);
    scores.set("general_knowledge", (scores.get("general_knowledge") ?? 0) - 2);
    scores.set("health", (scores.get("health") ?? 0) - 1);
  }

  let bestIntent: Intent = "other";
  let bestScore = 0;

  for (const [intent, score] of scores.entries()) {
    if (score > bestScore) {
      bestScore = score;
      bestIntent = intent;
    }
  }

  if (bestScore === 0) {
    if (hasAstrologyContext(message)) {
      return { intent: "timing", confidence: 0.4 };
    }
    return { intent: "other", confidence: 0.2 };
  }

  return {
    intent: bestIntent,
    confidence: Math.min(1, bestScore / 6),
  };
}

export function isNonAstrologyQuestion(intent: Intent, message: string): boolean {
  if (NON_ASTROLOGY_INTENTS.has(intent)) {
    return !hasAstrologyContext(message);
  }

  if (intent === "health" || intent === "other") {
    return !hasAstrologyContext(message);
  }

  return false;
}

export function agentForIntent(intent: Intent): AgentId {
  return INTENT_TO_AGENT[intent];
}

export function agentHandlesIntent(agentId: AgentId, intent: Intent): boolean {
  if (agentId === "jyoti") {
    return false;
  }
  return AGENT_INTENTS[agentId].includes(intent);
}

export function routeQuestionToAgent(question: string): AgentId {
  if (isConversationMeta(question)) {
    return "meera";
  }

  const { intent } = classifyIntent(question);
  return agentForIntent(intent);
}

export function buildBoundaryRefusal(agentId: AgentId, intent: Intent): string {
  if (intent === "math" && MATH_REFUSAL[agentId]) {
    return MATH_REFUSAL[agentId] as string;
  }

  return AGENT_BOUNDARY_REFUSAL[agentId];
}

export function evaluateAgentBoundary(
  message: string,
  agentId: AgentId,
): {
  intent: Intent;
  allowed: boolean;
  refusalMessage?: string;
} {
  const { intent } = classifyIntent(message);

  if (isConversationMeta(message)) {
    return { intent, allowed: true };
  }

  if (agentId === "meera" && isMeeraRelationshipTopic(message)) {
    return { intent: intent === "other" ? "love" : intent, allowed: true };
  }

  if (agentId === "vikram" && isVikramCareerTopic(message)) {
    return { intent: intent === "other" ? "career" : intent, allowed: true };
  }

  if (agentId === "raghav" && isRaghavFamilyTopic(message)) {
    return { intent: intent === "other" ? "marriage" : intent, allowed: true };
  }

  if (agentId === "kaal" && isKaalTimingTopic(message)) {
    return { intent: intent === "other" ? "timing" : intent, allowed: true };
  }

  if (isNonAstrologyQuestion(intent, message)) {
    return {
      intent,
      allowed: false,
      refusalMessage: buildBoundaryRefusal(agentId, intent),
    };
  }

  if (agentId === "jyoti") {
    if (
      isJyotiCompanionTopic(message) ||
      hasAstrologyContext(message) ||
      ["love", "marriage", "family", "career", "finance", "timing", "emotional_support"].includes(
        intent,
      )
    ) {
      return { intent, allowed: true };
    }

    if (intent === "math" || intent === "technology" || intent === "weather") {
      return {
        intent,
        allowed: false,
        refusalMessage: buildBoundaryRefusal(agentId, intent),
      };
    }

    if (intent === "general_knowledge" && !hasAstrologyContext(message)) {
      return {
        intent,
        allowed: false,
        refusalMessage: buildBoundaryRefusal(agentId, intent),
      };
    }

    return { intent, allowed: true };
  }

  if (!AGENT_INTENTS[agentId].includes(intent)) {
    return {
      intent,
      allowed: false,
      refusalMessage: buildBoundaryRefusal(agentId, intent),
    };
  }

  return { intent, allowed: true };
}

export function getAgentDomainPrompt(agentId: AgentId): string {
  const agent = getAgentOrDefault(agentId);

  if (hasDedicatedSystemPrompt(agentId)) {
    return agent.systemPrompt;
  }

  const specialty = agent.specialty.toLowerCase();

  return [
    `You are ${agent.name}, a real Vedic astrologer in a live consultation — not a general AI.`,
    `Your domain is ${specialty}.`,
    "Off-topic questions: refuse briefly in 1–2 sentences and redirect to your domain. Do not answer, explain, or transfer.",
  ].join(" ");
}
