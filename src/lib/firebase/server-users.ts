import type { SubscriptionStatus } from "@/lib/types/app";

/** Daily question cap disabled — all users can chat without limits. */
export const FREE_DAILY_QUESTION_LIMIT = Number.POSITIVE_INFINITY;

export class QuestionLimitError extends Error {
  constructor() {
    super("Daily free question limit reached");
    this.name = "QuestionLimitError";
  }
}

type QuestionLimitState = {
  usedToday: number;
  subscriptionStatus?: SubscriptionStatus;
  enforcedOnServer: boolean;
};

type FirestoreValue = {
  integerValue?: string;
  stringValue?: string;
};

type FirestoreDocument = {
  fields?: Record<string, FirestoreValue>;
};

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function parseFirestoreUserDoc(doc: FirestoreDocument): QuestionLimitState {
  const fields = doc.fields ?? {};
  const questionsDate = fields.questionsDate?.stringValue;
  const sameDay = questionsDate === todayIso();
  const usedToday = sameDay
    ? Number(fields.questionsUsedToday?.integerValue ?? 0)
    : 0;

  const status = fields.subscriptionStatus?.stringValue;
  const subscriptionStatus =
    status === "free" || status === "premium" || status === "trial"
      ? status
      : undefined;

  return { usedToday, subscriptionStatus, enforcedOnServer: true };
}

async function readUserDocWithRest(
  uid: string,
  idToken: string,
): Promise<FirestoreDocument | null> {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!projectId) {
    return null;
  }

  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/users/${uid}`;
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${idToken}` },
  });

  if (!response.ok) {
    return null;
  }

  return (await response.json()) as FirestoreDocument;
}

export async function getQuestionLimitState(
  uid: string,
  idToken?: string,
): Promise<QuestionLimitState> {
  if (idToken) {
    const doc = await readUserDocWithRest(uid, idToken);
    if (doc) {
      return parseFirestoreUserDoc(doc);
    }
  }

  return { usedToday: 0, enforcedOnServer: false };
}

export function isUnlimitedSubscription(
  status?: SubscriptionStatus,
): boolean {
  return status === "premium" || status === "trial";
}

export function questionsRemaining(
  _state: QuestionLimitState,
): number | null {
  return null;
}

export async function assertQuestionAllowed(
  uid: string,
  idToken?: string,
): Promise<QuestionLimitState> {
  void uid;
  void idToken;
  return { usedToday: 0, enforcedOnServer: false };
}

export async function incrementQuestionsUsedServer(
  uid: string,
  idToken: string,
): Promise<void> {
  void uid;
  void idToken;
}
