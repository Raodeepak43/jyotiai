import type { AgentId } from "@/lib/agents";
import type { EmotionState } from "@/lib/orchestration/types";
import { log } from "@/lib/observability/logger";
import { getVoiceProfile } from "@/lib/soul/voice-personality";
import type { VoiceSynthesisMeta } from "@/lib/types/voice";

export type DograhTtsRequest = {
  text: string;
  agentId: AgentId;
  emotion: EmotionState;
  language?: string;
};

export type DograhTtsResult = {
  audioBase64: string;
  mimeType: string;
  voice: VoiceSynthesisMeta;
};

export type DograhSttResult = {
  transcript: string;
};

function getConfig() {
  return {
    baseUrl: (process.env.DOGRAH_API_URL ?? "https://api.dograh.com").replace(/\/$/, ""),
    apiKey: process.env.DOGRAH_API_KEY ?? "",
    sttPath: process.env.DOGRAH_STT_PATH ?? "/v1/stt",
    ttsPath: process.env.DOGRAH_TTS_PATH ?? "/v1/tts",
  };
}

export function isDograhConfigured(): boolean {
  return Boolean(process.env.DOGRAH_API_KEY);
}

export async function transcribeAudio(
  audioBase64: string,
  mimeType = "audio/wav",
): Promise<DograhSttResult> {
  const { baseUrl, apiKey, sttPath } = getConfig();
  if (!apiKey) {
    throw new Error("DOGRAH_API_KEY is not configured");
  }

  const response = await fetch(`${baseUrl}${sttPath}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ audio: audioBase64, mime_type: mimeType }),
  });

  if (!response.ok) {
    const detail = await response.text();
    log.dograh("stt.failed", { status: response.status, detail: detail.slice(0, 200) });
    throw new Error(`Dograh STT failed (${response.status}): ${detail.slice(0, 200)}`);
  }

  const payload = (await response.json()) as { transcript?: string; text?: string };
  const transcript = payload.transcript ?? payload.text;
  if (!transcript?.trim()) {
    throw new Error("Dograh STT returned empty transcript");
  }

  return { transcript: transcript.trim() };
}

export async function synthesizeSpeech(
  request: DograhTtsRequest,
): Promise<DograhTtsResult | null> {
  const { baseUrl, apiKey, ttsPath } = getConfig();
  if (!apiKey) {
    return null;
  }

  const voiceMeta = buildVoiceSynthesisMeta(request.agentId, request.emotion);
  const response = await fetch(`${baseUrl}${ttsPath}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text: request.text,
      voice_id: voiceMeta.voiceId,
      speed: voiceMeta.speed,
      pitch: voiceMeta.pitch,
      style: voiceMeta.style,
      language: request.language ?? "en",
    }),
  });

  if (!response.ok) {
    log.dograh("tts.failed", { status: response.status, agentId: request.agentId });
    return null;
  }

  const payload = (await response.json()) as {
    audio?: string;
    audio_base64?: string;
    mime_type?: string;
  };

  const audioBase64 = payload.audio_base64 ?? payload.audio;
  if (!audioBase64) {
    return null;
  }

  return {
    audioBase64,
    mimeType: payload.mime_type ?? voiceMeta.mimeType,
    voice: voiceMeta,
  };
}

export function buildVoiceSynthesisMeta(
  agentId: AgentId,
  emotion: EmotionState,
): VoiceSynthesisMeta {
  const profile = getVoiceProfile(agentId);
  const speedMap = { slow: 0.85, medium: 1, fast: 1.1 } as const;
  let speed = speedMap[profile.speed];

  switch (emotion) {
    case "SAD":
    case "HEARTBROKEN":
    case "GUILTY":
    case "LONELY":
      speed *= 0.9;
      break;
    case "ANGRY":
      speed *= 0.95;
      break;
    case "HAPPY":
    case "HOPEFUL":
      speed *= 1.05;
      break;
    default:
      break;
  }

  return {
    speed,
    pitch: profile.pitch,
    voiceId: profile.voiceId,
    style: profile.style,
    mimeType: "audio/mpeg",
  };
}
