import { NextRequest, NextResponse } from "next/server";
import { generatePanelReading } from "@/lib/ai/anthropic";
import { AuthError, verifyIdToken } from "@/lib/firebase/verify-token";
import { log } from "@/lib/observability/logger";
import { captureException } from "@/lib/observability/sentry";
import { toPanelResponse, validatePanelResponse } from "@/lib/panel/schema";
import type { PanelRequest, PanelResponse } from "@/lib/types/app";

function isPanelRequest(body: unknown): body is PanelRequest {
  if (!body || typeof body !== "object") {
    return false;
  }

  const value = body as PanelRequest;
  return typeof value.question === "string" && value.question.trim().length > 0;
}

export async function POST(request: NextRequest) {
  try {
    await verifyIdToken(request);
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

  if (!isPanelRequest(body)) {
    return NextResponse.json(
      { error: "Missing or invalid question." },
      { status: 400 },
    );
  }

  try {
    const raw = await generatePanelReading(
      body.question.trim(),
      body.chartContext,
      body.language ?? "en",
    );

    const validated = validatePanelResponse(raw);
    const response: PanelResponse = toPanelResponse(validated);

    log.panel("panel.response", {
      agentCount: response.agents.length,
      confidence: response.confidence,
    });

    return NextResponse.json(response);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Panel reading failed";
    const status = message.includes("ANTHROPIC_API_KEY") ? 503 : 502;

    log.error("panel.failed", { message });
    captureException(error, { route: "/api/panel" });

    const fallback: PanelResponse = toPanelResponse(
      validatePanelResponse({
        consensus: "",
        agents: [],
        confidence: 0,
      }),
    );

    return NextResponse.json(
      status >= 500 ? fallback : { error: message },
      { status },
    );
  }
}
