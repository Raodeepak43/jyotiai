import { getDoc } from "firebase/firestore";
import { getFirebaseDb, parseFirestoreDate } from "@/lib/firebase/config";
import type {
  ChartSummary,
  SubscriptionStatus,
  UserProfile,
  UserSettings,
} from "@/lib/types/app";
import type { BirthPlace } from "@/lib/types/onboarding";
import { patchUserDocument, userDocRef } from "@/lib/firebase/user-doc";
import { sanitizeUserSettings } from "@/lib/firebase/sanitize";

const ALLOWED_LANGUAGES = new Set(["en", "hi", "pa"]);

function parseBirthPlace(value: unknown): BirthPlace | undefined {
  if (!value || typeof value !== "object") {
    return undefined;
  }

  const place = value as BirthPlace;
  if (
    typeof place.label !== "string" ||
    typeof place.latitude !== "number" ||
    typeof place.longitude !== "number"
  ) {
    return undefined;
  }

  return place;
}

function parseChartSummary(value: unknown): ChartSummary | undefined {
  if (!value || typeof value !== "object") {
    return undefined;
  }

  const summary = value as ChartSummary;
  if (
    typeof summary.lagna !== "string" ||
    typeof summary.moonSign !== "string" ||
    typeof summary.birthPlace !== "string"
  ) {
    return undefined;
  }

  return summary;
}

function parseUserSettings(value: unknown): UserSettings | undefined {
  if (!value || typeof value !== "object") {
    return undefined;
  }

  const settings = value as UserSettings;
  return {
    dailyReminder:
      typeof settings.dailyReminder === "boolean"
        ? settings.dailyReminder
        : undefined,
    notificationsEnabled:
      typeof settings.notificationsEnabled === "boolean"
        ? settings.notificationsEnabled
        : undefined,
    shareAnalytics:
      typeof settings.shareAnalytics === "boolean"
        ? settings.shareAnalytics
        : undefined,
  };
}

export function toUserProfile(uid: string, data: Record<string, unknown>): UserProfile | null {
  const birthPlace = parseBirthPlace(data.birthPlace);

  if (
    typeof data.name !== "string" ||
    typeof data.dateOfBirth !== "string" ||
    typeof data.timeOfBirth !== "string" ||
    typeof data.onboardingComplete !== "boolean" ||
    !birthPlace
  ) {
    return null;
  }

  return {
    uid,
    name: data.name,
    dateOfBirth: data.dateOfBirth,
    timeOfBirth: data.timeOfBirth,
    birthPlace,
    phoneNumber:
      typeof data.phoneNumber === "string" ? data.phoneNumber : undefined,
    email: typeof data.email === "string" ? data.email : undefined,
    onboardingComplete: data.onboardingComplete,
    language: typeof data.language === "string" ? data.language : undefined,
    settings: parseUserSettings(data.settings),
    subscriptionStatus:
      data.subscriptionStatus === "free" ||
      data.subscriptionStatus === "premium" ||
      data.subscriptionStatus === "trial"
        ? (data.subscriptionStatus as SubscriptionStatus)
        : undefined,
    questionsUsedToday:
      typeof data.questionsUsedToday === "number"
        ? data.questionsUsedToday
        : typeof data.messagesUsedToday === "number"
          ? data.messagesUsedToday
          : undefined,
    questionsDate:
      typeof data.questionsDate === "string" ? data.questionsDate : undefined,
    chartSummary: parseChartSummary(data.chartSummary),
    createdAt: parseFirestoreDate(data.createdAt),
    updatedAt: parseFirestoreDate(data.updatedAt),
  };
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(userDocRef(uid));
  if (!snap.exists()) {
    return null;
  }

  return toUserProfile(uid, snap.data());
}

export async function getUserSettings(uid: string): Promise<UserSettings> {
  const profile = await getUserProfile(uid);
  return profile?.settings ?? {};
}

export async function updateUserSettings(
  uid: string,
  settings: UserSettings,
): Promise<void> {
  const payload = sanitizeUserSettings({
    dailyReminder: settings.dailyReminder ?? true,
    notificationsEnabled: settings.notificationsEnabled ?? true,
    shareAnalytics: settings.shareAnalytics ?? false,
  });

  await patchUserDocument(uid, { settings: payload });
}

export async function updateUserLanguage(
  uid: string,
  language: string,
): Promise<void> {
  if (!ALLOWED_LANGUAGES.has(language)) {
    throw new Error(`Unsupported language: ${language}`);
  }

  await patchUserDocument(uid, { language });
}

export async function updateChartSummary(
  uid: string,
  chartSummary: ChartSummary,
): Promise<void> {
  await patchUserDocument(uid, { chartSummary });
}

export async function incrementQuestionsUsed(uid: string): Promise<void> {
  const profile = await getUserProfile(uid);
  const today = new Date().toISOString().slice(0, 10);
  const sameDay = profile?.questionsDate === today;
  const currentCount = sameDay ? (profile?.questionsUsedToday ?? 0) : 0;

  await patchUserDocument(uid, {
    questionsUsedToday: currentCount + 1,
    questionsDate: today,
  });
}
