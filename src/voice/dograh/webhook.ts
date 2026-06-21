import type { VoiceRequest } from "@/lib/types/voice";
import type { DograhWebhookPayload } from "@/lib/types/voice";

export function parseDograhWebhookPayload(body: unknown): DograhWebhookPayload {
  if (!body || typeof body !== "object") {
    return {};
  }
  return body as DograhWebhookPayload;
}

export function webhookToVoiceRequest(
  payload: DograhWebhookPayload,
  fallbackAgent = "jyoti",
): VoiceRequest {
  const message =
    payload.transcript ??
    payload.message ??
    payload.user_message ??
    "";

  return {
    userId: payload.user_id,
    agent: payload.agent ?? fallbackAgent,
    message: message.trim() || undefined,
    sessionId: payload.session_id,
    synthesize: payload.synthesize ?? true,
  };
}

export function verifyDograhWebhookSecret(
  requestHeaders: Headers,
): boolean {
  const secret = process.env.DOGRAH_WEBHOOK_SECRET;
  if (!secret) {
    return true;
  }

  const header =
    requestHeaders.get("x-dograh-signature") ??
    requestHeaders.get("authorization") ??
    "";

  if (header.startsWith("Bearer ")) {
    return header.slice(7) === secret;
  }

  return header === secret;
}
