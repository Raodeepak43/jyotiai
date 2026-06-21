function isFirestoreSentinel(value: unknown): boolean {
  return (
    value !== null &&
    typeof value === "object" &&
    "_methodName" in (value as Record<string, unknown>)
  );
}

/** Remove undefined values — Firestore rejects updateDoc() with undefined fields. */
export function stripUndefined<T>(value: T): T {
  if (value === undefined) {
    return value;
  }

  if (isFirestoreSentinel(value)) {
    return value;
  }

  if (Array.isArray(value)) {
    return value
      .map((item) => stripUndefined(item))
      .filter((item) => item !== undefined) as T;
  }

  if (value !== null && typeof value === "object" && !(value instanceof Date)) {
    const output: Record<string, unknown> = {};
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      if (nested === undefined) continue;
      output[key] = stripUndefined(nested);
    }
    return output as T;
  }

  return value;
}

export function sanitizeUserSettings(
  settings: Record<string, unknown>,
): Record<string, boolean> {
  return {
    dailyReminder: settings.dailyReminder === true,
    notificationsEnabled: settings.notificationsEnabled !== false,
    shareAnalytics: settings.shareAnalytics === true,
  };
}
