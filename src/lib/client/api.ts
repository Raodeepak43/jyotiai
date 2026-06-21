import type { User } from "firebase/auth";
import type { OrchestrationState } from "@/orchestrator";
import type { ReadingResponse } from "@/lib/types/app";

export async function sendReading(
  user: User,
  body: {
    agentId: string;
    message: string;
    sessionId?: string;
    chartContext?: Record<string, unknown>;
    language?: string;
    userName?: string;
    history?: Array<{ role: "user" | "assistant"; content: string }>;
    orchestrationState?: OrchestrationState;
  },
): Promise<ReadingResponse> {
  const token = await user.getIdToken();
  const response = await fetch("/api/reading", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const payload = (await response.json()) as ReadingResponse & { error?: string };

  if (!response.ok) {
    throw new Error(payload.error ?? "Could not get a reading.");
  }

  return payload;
}

export async function sendPanelQuestion(
  user: User,
  body: {
    question: string;
    chartContext?: Record<string, unknown>;
    language?: string;
  },
) {
  const token = await user.getIdToken();
  const response = await fetch("/api/panel", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error ?? "Panel request failed.");
  }
  return payload;
}

export async function runMatch(body: {
  chartA: Record<string, unknown>;
  chartB: Record<string, unknown>;
}) {
  const response = await fetch("/api/match", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error ?? "Match failed.");
  }
  return payload;
}

export async function sendVoice(
  user: User,
  body: {
    agent: string;
    message?: string;
    audioBase64?: string;
    audioMimeType?: string;
    sessionId?: string;
    synthesize?: boolean;
    chartContext?: Record<string, unknown>;
    language?: string;
    history?: Array<{ role: "user" | "assistant"; content: string }>;
    orchestrationState?: OrchestrationState;
  },
) {
  const token = await user.getIdToken();
  const response = await fetch("/api/voice", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error ?? "Voice consultation failed.");
  }

  return payload;
}
