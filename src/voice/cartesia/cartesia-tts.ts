import type { AgentId } from "@/lib/agents";
import type { EmotionState } from "@/lib/orchestration/types";
import { log } from "@/lib/observability/logger";
import type { VoiceSynthesisMeta } from "@/lib/types/voice";
import { resolveCartesiaLanguage } from "@/voice/cartesia/transcript-language";
import { buildVoiceSynthesisMeta } from "@/voice/dograh/dograh-service";

const DEFAULT_VOICE_ID = "95d51f79-c397-46f9-b49a-23763d3eaa2d";
const DEFAULT_MODEL_ID = "sonic-3.5";
const CARTESIA_VERSION = "2026-03-01";

export type CartesiaTtsRequest = {
  text: string;
  agentId: AgentId;
  emotion: EmotionState;
  language?: string;
};

export type CartesiaTtsResult = {
  audioBase64: string;
  mimeType: string;
  voice: VoiceSynthesisMeta;
};

function getCartesiaVoiceId(agentId: AgentId): string {
  const byAgent: Record<AgentId, string | undefined> = {
    meera: process.env.CARTESIA_VOICE_MEERA,
    raghav: process.env.CARTESIA_VOICE_RAGHAV,
    vikram: process.env.CARTESIA_VOICE_VIKRAM,
    kaal: process.env.CARTESIA_VOICE_KAAL,
    jyoti: process.env.CARTESIA_VOICE_JYOTI,
  };

  return (
    byAgent[agentId]?.trim() ||
    process.env.CARTESIA_VOICE_DEFAULT?.trim() ||
    DEFAULT_VOICE_ID
  );
}

function mapCartesiaLanguage(transcript: string, preferredLanguage?: string): string {
  return resolveCartesiaLanguage(transcript, preferredLanguage);
}

/** Strip emoji so TTS reads natural Hindi/English prose. */
function sanitizeTranscript(text: string): string {
  return text
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function isCartesiaConfigured(): boolean {
  return Boolean(process.env.CARTESIA_API_KEY?.trim());
}

export async function synthesizeCartesiaSpeech(
  request: CartesiaTtsRequest,
): Promise<CartesiaTtsResult | null> {
  const apiKey = process.env.CARTESIA_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }

  const transcript = sanitizeTranscript(request.text);
  if (!transcript) {
    return null;
  }

  const voiceId = getCartesiaVoiceId(request.agentId);
  const voiceMeta = buildVoiceSynthesisMeta(request.agentId, request.emotion);
  const cartesiaLanguage = mapCartesiaLanguage(transcript, request.language);
  const speechSpeed =
    cartesiaLanguage === "hi"
      ? Math.min(voiceMeta.speed ?? 1, 0.92)
      : (voiceMeta.speed ?? 1);

  const response = await fetch("https://api.cartesia.ai/tts/bytes", {
    method: "POST",
    headers: {
      "Cartesia-Version": CARTESIA_VERSION,
      "X-API-Key": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model_id: process.env.CARTESIA_MODEL_ID?.trim() || DEFAULT_MODEL_ID,
      transcript,
      voice: {
        mode: "id",
        id: voiceId,
      },
      output_format: {
        container: "wav",
        encoding: "pcm_s16le",
        sample_rate: 44100,
      },
      language: cartesiaLanguage,
      generation_config: {
        speed: speechSpeed,
        volume: 1,
      },
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    log.dograh("cartesia.tts.failed", {
      status: response.status,
      agentId: request.agentId,
      detail: detail.slice(0, 200),
    });
    return null;
  }

  const bytes = Buffer.from(await response.arrayBuffer());

  return {
    audioBase64: bytes.toString("base64"),
    mimeType: "audio/wav",
    voice: {
      ...voiceMeta,
      voiceId,
      mimeType: "audio/wav",
    },
  };
}
