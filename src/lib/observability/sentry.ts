import { log } from "@/lib/observability/logger";

/** Lightweight error capture — wire to @sentry/nextjs when SENTRY_DSN is set. */
export function captureException(
  error: unknown,
  context?: Record<string, unknown>,
): void {
  const message = error instanceof Error ? error.message : String(error);
  log.error("sentry.capture", {
    message,
    stack: error instanceof Error ? error.stack : undefined,
    ...context,
  });
}
