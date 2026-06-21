import { NextRequest, NextResponse } from "next/server";
import { AuthError, extractBearerToken, verifyIdToken } from "@/lib/firebase/verify-token";
import {
  isQuestionLimitError,
  resolveAgentFromRequest,
  runAuthenticatedConsultation,
} from "@/services/consultation";
import {
  parseDograhWebhookPayload,
  verifyDograhWebhookSecret,
  webhookToVoiceRequest,
} from "@/voice/dograh/webhook";
import { attachVoiceOutput } from "@/voice/dograh/voice-controller";

/**
 * Dograh webhook — intelligence stays in JyotiAI orchestration.
 * Dograh sends transcript; we return reply (+ optional TTS audio).
 */
export async function POST(request: NextRequest) {
  if (!verifyDograhWebhookSecret(request.headers)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const payload = parseDograhWebhookPayload(body);
  const voiceRequest = webhookToVoiceRequest(payload);

  if (!voiceRequest.message?.trim()) {
    return NextResponse.json({ error: "Missing transcript in webhook payload." }, { status: 400 });
  }

  let uid: string | undefined;
  let idToken: string | undefined;

  try {
    idToken = extractBearerToken(request);
    uid = await verifyIdToken(request);
  } catch (error) {
    if (!(error instanceof AuthError) || error.status !== 401) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  if (!uid || !idToken) {
    if (!voiceRequest.userId) {
      return NextResponse.json(
        { error: "Provide Authorization bearer token or user_id in webhook payload." },
        { status: 401 },
      );
    }
    uid = voiceRequest.userId;
    idToken = process.env.DOGRAH_SERVICE_TOKEN ?? "";
    if (!idToken) {
      return NextResponse.json(
        { error: "DOGRAH_SERVICE_TOKEN required for server-side user_id lookups." },
        { status: 503 },
      );
    }
  }

  const agentId = resolveAgentFromRequest(voiceRequest.agent, voiceRequest.message);

  try {
    const consultation = await runAuthenticatedConsultation({
      uid,
      idToken,
      agentId,
      message: voiceRequest.message,
      orchestrationState: voiceRequest.orchestrationState,
      history: voiceRequest.history,
      chartContext: voiceRequest.chartContext,
      language: voiceRequest.language,
    });

    const withVoice = await attachVoiceOutput(consultation, {
      synthesize: voiceRequest.synthesize,
      language: voiceRequest.language,
    });

    return NextResponse.json({
      reply: withVoice.reply,
      transcript: withVoice.transcript,
      agent: withVoice.agent,
      sessionSummary: withVoice.sessionSummary,
      orchestrationState: withVoice.orchestrationState,
      audioBase64: withVoice.audioBase64,
      audioMimeType: withVoice.audioMimeType,
      voice: withVoice.voice,
    });
  } catch (error) {
    if (isQuestionLimitError(error)) {
      return NextResponse.json({ error: "Daily limit reached." }, { status: 429 });
    }

    const message = error instanceof Error ? error.message : "Webhook consultation failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
