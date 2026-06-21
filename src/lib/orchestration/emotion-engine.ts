import type { EmotionState } from "@/lib/orchestration/types";

const EMOTION_SIGNALS: Record<EmotionState, RegExp[]> = {
  HAPPY: [/\b(happy|joy|excited|great|wonderful|amazing|khush)\b/i],
  SAD: [
    /\b(sad|hurt|cry|crying|depressed|upset|dard|dukh)\b/i,
  ],
  HEARTBROKEN: [
    /\b(heartbroken|broken heart|tod gaya|broken inside|can't move on)\b/i,
  ],
  GUILTY: [/\b(guilt|guilty|ashamed|shame|regret|sorry i)\b/i],
  LONELY: [/\b(lonely|loneliness|akela|akelepan|no one|alone)\b/i],
  ANGRY: [/\b(angry|furious|hate|betrayed|rage|mad at|gussa)\b/i],
  ANXIOUS: [/\b(anxious|worried|scared|nervous|tension|stress|fear|dar)\b/i],
  CONFUSED: [/\b(confused|lost|don't know|unsure|mixed signals|unclear)\b/i],
  HOPEFUL: [/\b(hope|hopeful|optimistic|maybe|looking forward)\b/i],
  NORMAL: [],
};

const PRIORITY: EmotionState[] = [
  "HEARTBROKEN",
  "GUILTY",
  "LONELY",
  "ANGRY",
  "ANXIOUS",
  "SAD",
  "CONFUSED",
  "HAPPY",
  "HOPEFUL",
];

export function detectEmotion(
  message: string,
  previous: EmotionState = "NORMAL",
): EmotionState {
  for (const emotion of PRIORITY) {
    const patterns = EMOTION_SIGNALS[emotion];
    if (patterns.some((pattern) => pattern.test(message))) {
      return emotion;
    }
  }

  return previous;
}

export function emotionToneHint(emotion: EmotionState): string {
  switch (emotion) {
    case "HAPPY":
      return "User sounds happy. Match warmth without overpromising.";
    case "SAD":
    case "HEARTBROKEN":
      return "User sounds hurt. Be gentle. Acknowledge pain before any question.";
    case "GUILTY":
      return "User carries guilt. No judgment. Understand before guiding.";
    case "LONELY":
      return "User sounds alone. Warm presence first — do not rush to chart.";
    case "ANGRY":
      return "User sounds upset. Stay calm. Don't dismiss their anger.";
    case "ANXIOUS":
      return "User sounds worried. Reassure without false promises.";
    case "CONFUSED":
      return "User sounds uncertain. Clarify gently with one question at a time.";
    case "HOPEFUL":
      return "User sounds hopeful. Match their warmth without overpromising.";
    default:
      return "Keep a natural, unhurried consultation tone.";
  }
}
