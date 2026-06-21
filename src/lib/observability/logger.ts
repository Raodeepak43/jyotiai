type LogLevel = "info" | "warn" | "error";

type LogContext = Record<string, unknown>;

function emit(level: LogLevel, event: string, context?: LogContext): void {
  const payload = {
    ts: new Date().toISOString(),
    service: "jyotiai-web",
    event,
    ...context,
  };

  const line = JSON.stringify(payload);

  if (level === "error") {
    console.error(line);
    return;
  }

  if (level === "warn") {
    console.warn(line);
    return;
  }

  console.info(line);
}

export const log = {
  info: (event: string, context?: LogContext) => emit("info", event, context),
  warn: (event: string, context?: LogContext) => emit("warn", event, context),
  error: (event: string, context?: LogContext) => emit("error", event, context),
  panel: (message: string, context?: LogContext) =>
    emit("info", "panel", { message, ...context }),
  claude: (message: string, context?: LogContext) =>
    emit("info", "claude", { message, ...context }),
  dograh: (message: string, context?: LogContext) =>
    emit("info", "dograh", { message, ...context }),
  firebase: (message: string, context?: LogContext) =>
    emit("error", "firebase", { message, ...context }),
};
