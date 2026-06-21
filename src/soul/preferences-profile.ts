import type { UserSettings } from "@/lib/types/app";

export type SoulPreferences = {
  language: string;
  voiceStyle?: string;
  notificationsEnabled?: boolean;
  dailyReminder?: boolean;
};

export function buildPreferences(
  settings: UserSettings | undefined,
  language: string,
): SoulPreferences {
  return {
    language,
    notificationsEnabled: settings?.notificationsEnabled,
    dailyReminder: settings?.dailyReminder,
  };
}
