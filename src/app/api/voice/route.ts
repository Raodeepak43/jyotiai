import { NextRequest, NextResponse } from "next/server";
import { AuthError, extractBearerToken, verifyIdToken } from "@/lib/firebase/verify-token";
import type { VoiceRequest } from "@/lib/types/voice";
import {
  isQuestionLimitError,
  resolveAgentFromRequest,
  runAuthenticatedConsultation,
} from "@/services/consultation";
import { processVoiceTurn } from "@/voice/dograh/voice-controller";

function isVoiceRequest(body: unknown): body is VoiceRequest {
  if (!body || typeof body !== "object") return false;
  const value = body as VoiceRequest;
  const hasText = typeof value.message === "string" && value.message.trim().length > 0;
  const hasAudio =
    typeof value.audioBase64 === "string" && value.audioBase64.length > 0;
  return typeof value.agent === "string" && value.agent.length > 0 && (hasText || hasAudio);
}

export async function POST(request: NextRequest) {
  let uid: string;
  let idToken: string;

  try {
    idToken = extractBearerToken(request);
    uid = await verifyIdToken(request);
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!isVoiceRequest(body)) {
    return NextResponse.json(
      { error: "Missing or invalid agent/message (or audioBase64)." },
      { status: 400 },
    );
  }

  const agentId = resolveAgentFromRequest(body.agent, body.message ?? "");

  try {
    const result = await processVoiceTurn(
      {
        agentId,
        message: body.message,
        audioBase64: body.audioBase64,
        audioMimeType: body.audioMimeType,
        language: body.language,
        synthesize: body.synthesize ?? true,
      },
      async (transcript) =>
        runAuthenticatedConsultation({
          uid,
          idToken,
          agentId,
          message: transcript,
          orchestrationState: body.orchestrationState,
          history: body.history,
          chartContext: body.chartContext,
          language: body.language,
          voiceOutput: true,
        }),
    );

    return NextResponse.json(result);
  } catch (error) {
    if (isQuestionLimitError(error)) {
      return NextResponse.json(
        { error: "Daily free question limit reached.", questionsRemaining: 0 },
        { status: 429 },
      );
    }

    const message = error instanceof Error ? error.message : "Voice consultation failed";
    const status = message.includes("ANTHROPIC_API_KEY")
      ? 503
      : message.includes("DOGRAH")
        ? 502
        : message.includes("Provide message")
          ? 400
          : 502;

    return NextResponse.json({ error: message }, { status });
  }
}
