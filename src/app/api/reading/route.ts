import { NextRequest, NextResponse } from "next/server";
import { getAgentOrDefault, isAgentId } from "@/lib/agents";
import { AuthError, extractBearerToken, verifyIdToken } from "@/lib/firebase/verify-token";
import { log } from "@/lib/observability/logger";
import { captureException } from "@/lib/observability/sentry";
import type { ReadingRequest, ReadingResponse } from "@/lib/types/app";
import {
  isQuestionLimitError,
  runAuthenticatedConsultation,
} from "@/services/consultation";

function isReadingRequest(body: unknown): body is ReadingRequest {
  if (!body || typeof body !== "object") {
    return false;
  }

  const value = body as ReadingRequest;
  return (
    typeof value.agentId === "string" &&
    value.agentId.length > 0 &&
    typeof value.message === "string" &&
    value.message.trim().length > 0
  );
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

  if (!isReadingRequest(body)) {
    return NextResponse.json(
      { error: "Missing or invalid agentId/message." },
      { status: 400 },
    );
  }

  const agentId = isAgentId(body.agentId) ? body.agentId : "meera";
  getAgentOrDefault(agentId);

  try {
    const result = await runAuthenticatedConsultation({
      uid,
      idToken,
      agentId,
      message: body.message.trim(),
      orchestrationState: body.orchestrationState,
      history: body.history,
      chartContext: body.chartContext as Record<string, unknown> | undefined,
      language: body.language,
      userName: body.userName,
    });

    const response: ReadingResponse = {
      reply: result.reply,
      questionsRemaining: result.questionsRemaining ?? null,
      refused: result.refused,
      orchestrationState: result.orchestrationState,
      stage: result.stage,
      usedClaude: result.usedClaude,
      confidence: result.confidence,
      sessionSummary: result.orchestrationState.sessionSummary,
      ...(result.limitEnforcement
        ? { limitEnforcement: result.limitEnforcement }
        : { limitEnforcement: "client" as const }),
    };

    return NextResponse.json(response);
  } catch (error) {
    if (isQuestionLimitError(error)) {
      return NextResponse.json(
        {
          error: "Daily free question limit reached.",
          questionsRemaining: 0,
        },
        { status: 429 },
      );
    }

    const message =
      error instanceof Error ? error.message : "Reading generation failed";
    const status = message.includes("ANTHROPIC_API_KEY") ? 503 : 502;

    log.error("reading.failed", { message, uid });
    captureException(error, { route: "/api/reading", uid });

    return NextResponse.json({ error: message }, { status });
  }
}
