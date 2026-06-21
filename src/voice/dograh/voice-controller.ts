import type { AgentId } from "@/lib/agents";
import type { EmotionState } from "@/lib/orchestration/types";
import type { VoiceResponse } from "@/lib/types/voice";
import {
  buildVoiceSynthesisMeta,
  transcribeAudio,
} from "@/voice/dograh/dograh-service";
import { synthesizeAgentSpeech } from "@/voice/tts/synthesize-agent-speech";

export type VoiceTurnInput = {
  agentId: AgentId;
  message?: string;
  audioBase64?: string;
  audioMimeType?: string;
  language?: string;
  synthesize?: boolean;
};

export type VoiceTurnOutput = {
  transcript: string;
  audioBase64?: string;
  audioMimeType?: string;
  voice?: ReturnType<typeof buildVoiceSynthesisMeta>;
};

export async function resolveVoiceTranscript(
  input: VoiceTurnInput,
): Promise<string> {
  if (input.message?.trim()) {
    return input.message.trim();
  }

  if (input.audioBase64) {
    const stt = await transcribeAudio(
      input.audioBase64,
      input.audioMimeType ?? "audio/wav",
    );
    return stt.transcript;
  }

  throw new Error("Provide message text or audioBase64.");
}

export async function attachVoiceOutput(
  consultation: VoiceResponse,
  options: { synthesize?: boolean; language?: string },
): Promise<VoiceResponse> {
  if (!options.synthesize) {
    return {
      ...consultation,
      voice: buildVoiceSynthesisMeta(consultation.agent, consultation.emotion),
    };
  }

  const tts = await synthesizeAgentSpeech({
    text: consultation.reply,
    agentId: consultation.agent,
    emotion: consultation.emotion,
    language: options.language,
  });

  if (!tts) {
    return {
      ...consultation,
      voice: buildVoiceSynthesisMeta(consultation.agent, consultation.emotion),
    };
  }

  return {
    ...consultation,
    audioBase64: tts.audioBase64,
    audioMimeType: tts.mimeType,
    voice: tts.voice,
  };
}

export function voiceToneDirective(emotion: EmotionState): string {
  switch (emotion) {
    case "SAD":
    case "HEARTBROKEN":
    case "GUILTY":
    case "LONELY":
      return "Speak slowly, warmly, gently — hold space.";
    case "ANGRY":
      return "Stay calm, steady, unhurried — lower the temperature.";
    case "HAPPY":
    case "HOPEFUL":
      return "Warm, lightly energetic — match their lift without rushing.";
    case "ANXIOUS":
      return "Reassuring pace, soft tone, no false promises.";
    case "CONFUSED":
      return "Patient, clear, one thought at a time.";
    default:
      return "Natural consultation rhythm — wise Indian astrologer.";
  }
}

export async function processVoiceTurn(
  input: VoiceTurnInput,
  runConsultation: (transcript: string) => Promise<VoiceResponse>,
): Promise<VoiceResponse> {
  const transcript = await resolveVoiceTranscript(input);
  const consultation = await runConsultation(transcript);
  return attachVoiceOutput(
    { ...consultation, transcript },
    { synthesize: input.synthesize, language: input.language },
  );
}
