import type { AgentId } from "@/lib/agents";
import type { EmotionState } from "@/lib/orchestration/types";
import type { VoiceSynthesisMeta } from "@/lib/types/voice";
import {
  isCartesiaConfigured,
  synthesizeCartesiaSpeech,
} from "@/voice/cartesia/cartesia-tts";
import {
  buildVoiceSynthesisMeta,
  isDograhConfigured,
  synthesizeSpeech as synthesizeDograhSpeech,
} from "@/voice/dograh/dograh-service";

export type AgentSpeechRequest = {
  text: string;
  agentId: AgentId;
  emotion: EmotionState;
  language?: string;
};

export type AgentSpeechResult = {
  audioBase64: string;
  mimeType: string;
  voice: VoiceSynthesisMeta;
  provider: "cartesia" | "dograh";
};

export function isServerTtsConfigured(): boolean {
  return isCartesiaConfigured() || isDograhConfigured();
}

export function getServerTtsConfigError(): string | null {
  if (isServerTtsConfigured()) {
    return null;
  }
  return "Set CARTESIA_API_KEY (recommended) or DOGRAH_API_KEY for voice replies.";
}

export async function synthesizeAgentSpeech(
  request: AgentSpeechRequest,
): Promise<AgentSpeechResult | null> {
  if (isCartesiaConfigured()) {
    const cartesia = await synthesizeCartesiaSpeech(request);
    if (cartesia) {
      return { ...cartesia, provider: "cartesia" };
    }
  }

  if (isDograhConfigured()) {
    const dograh = await synthesizeDograhSpeech(request);
    if (dograh) {
      return { ...dograh, provider: "dograh" };
    }
  }

  return null;
}

export function buildAgentVoiceMeta(
  agentId: AgentId,
  emotion: EmotionState,
): VoiceSynthesisMeta {
  return buildVoiceSynthesisMeta(agentId, emotion);
}
