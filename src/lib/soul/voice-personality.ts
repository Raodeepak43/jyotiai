import type { AgentId } from "@/lib/agents";
import type { EmotionState } from "@/lib/orchestration/types";

export type VoiceProfile = {
  speed: "slow" | "medium" | "fast";
  tone: string;
  pauseStyle: string;
  vocabulary: string;
  voiceId?: string;
  pitch?: number;
  style?: string;
};

const PROFILES: Record<AgentId, VoiceProfile> = {
  meera: {
    speed: "slow",
    tone: "soft, warm, wise elder sister",
    pauseStyle: "gentle pauses after emotional words",
    vocabulary: "natural spoken Hindi (Devanagari) for voice; simple Hinglish only in text chat",
    voiceId: process.env.DOGRAH_VOICE_MEERA ?? "meera-hinglish",
    pitch: 1,
    style: "compassionate",
  },
  raghav: {
    speed: "medium",
    tone: "fatherly, traditional Pandit Ji",
    pauseStyle: "pause before family guidance or remedies",
    vocabulary: "traditional, parivar-oriented, elder warmth",
    voiceId: process.env.DOGRAH_VOICE_RAGHAV ?? "raghav-hindi",
    pitch: 0.95,
    style: "grounded",
  },
  vikram: {
    speed: "medium",
    tone: "mentor, calm, practical",
    pauseStyle: "pause before practical guidance or questions",
    vocabulary: "clear, grounded, long-term — not corporate jargon",
    voiceId: process.env.DOGRAH_VOICE_VIKRAM ?? "vikram-english",
    pitch: 1,
    style: "mentor",
  },
  kaal: {
    speed: "slow",
    tone: "deep, slow, minimal",
    pauseStyle: "long pauses; fewer words",
    vocabulary: "timing, dasha, muhurat — tendencies and windows",
    voiceId: process.env.DOGRAH_VOICE_KAAL ?? "kaal-deep",
    pitch: 0.9,
    style: "precise",
  },
  jyoti: {
    speed: "medium",
    tone: "friendly, compassionate, human, wise",
    pauseStyle: "natural rhythm; never transactional",
    vocabulary: "companion clarity — not customer support",
    voiceId: process.env.DOGRAH_VOICE_JYOTI ?? "jyoti-companion",
    pitch: 1,
    style: "companion",
  },
};

export function getVoiceProfile(agentId: AgentId): VoiceProfile {
  return PROFILES[agentId];
}

export function voicePromptHint(agentId: AgentId): string {
  const voice = getVoiceProfile(agentId);
  return `Voice: ${voice.speed} pace, ${voice.tone}, ${voice.pauseStyle}. Vocabulary: ${voice.vocabulary}. Voice and text are one consciousness — same memory, same person.`;
}
