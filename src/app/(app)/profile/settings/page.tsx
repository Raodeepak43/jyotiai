"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { ListRow } from "@/components/ui/ListRow";
import { Toggle } from "@/components/ui/Toggle";
import { updateUserLanguage, updateUserSettings } from "@/lib/firebase/settings";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useAuth } from "@/providers/AuthProvider";
import type { UserSettings } from "@/lib/types/app";

const LANGUAGE_LABELS: Record<string, string> = {
  en: "English",
  hi: "हिंदी",
  pa: "ਪੰਜਾਬੀ",
};

export default function SettingsPage() {
  const { user } = useAuth();
  const { profile } = useUserProfile();
  const [settings, setSettings] = useState<UserSettings>({});

  useEffect(() => {
    setSettings(profile?.settings ?? {});
  }, [profile?.settings]);

  async function patchSettings(next: Partial<UserSettings>) {
    if (!user) return;
    const merged = {
      dailyReminder: next.dailyReminder ?? settings.dailyReminder ?? true,
      notificationsEnabled:
        next.notificationsEnabled ?? settings.notificationsEnabled ?? true,
      shareAnalytics: next.shareAnalytics ?? settings.shareAnalytics ?? false,
    };
    setSettings(merged);
    await updateUserSettings(user.uid, merged);
  }

  return (
    <AppShell showNav={false}>
      <Link href="/profile" className="mb-4 text-xs text-muted">
        ← Profile
      </Link>
      <h1 className="mb-4 text-base font-medium">Settings</h1>

      <div className="flex items-center justify-between border-b border-line py-3 text-xs">
        <span>Language</span>
        <span className="text-muted">
          {LANGUAGE_LABELS[profile?.language ?? "en"] ?? "English"} ›
        </span>
      </div>

      <div className="flex items-center justify-between border-b border-line py-3 text-xs">
        <span>Daily horoscope push</span>
        <Toggle
          checked={settings.dailyReminder ?? true}
          onChange={(checked) => void patchSettings({ dailyReminder: checked })}
        />
      </div>

      <div className="flex items-center justify-between border-b border-line py-3 text-xs">
        <span>Notifications</span>
        <Toggle
          checked={settings.notificationsEnabled ?? true}
          onChange={(checked) =>
            void patchSettings({ notificationsEnabled: checked })
          }
        />
      </div>

      <div className="flex items-center justify-between border-b border-line py-3 text-xs">
        <span>Share analytics</span>
        <Toggle
          checked={settings.shareAnalytics ?? false}
          onChange={(checked) => void patchSettings({ shareAnalytics: checked })}
        />
      </div>

      <ListRow href="/profile/legal" label="Data & privacy" />

      <button
        type="button"
        className="mt-4 w-full border-b border-line py-3 text-left text-xs text-danger"
        onClick={() => {
          if (user && window.confirm("Delete account? This cannot be undone.")) {
            void updateUserLanguage(user.uid, profile?.language ?? "en");
          }
        }}
      >
        Delete account
      </button>
    </AppShell>
  );
}
