import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase/config";
import { stripUndefined } from "@/lib/firebase/sanitize";

export function userDocRef(uid: string) {
  return doc(getFirebaseDb(), "users", uid);
}

/** Merge patch into the existing user doc — never send undefined to Firestore. */
export async function patchUserDocument(
  uid: string,
  patch: Record<string, unknown>,
): Promise<void> {
  const ref = userDocRef(uid);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    throw new Error("User profile not found.");
  }

  await updateDoc(ref, {
    ...stripUndefined(patch),
    updatedAt: serverTimestamp(),
  });
}

export async function createUserDocument(
  uid: string,
  data: Record<string, unknown>,
): Promise<void> {
  await setDoc(userDocRef(uid), {
    ...stripUndefined(data),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

/** Create or merge user fields — used for onboarding birth profile saves. */
export async function upsertUserDocument(
  uid: string,
  data: Record<string, unknown>,
): Promise<void> {
  const ref = userDocRef(uid);
  const snap = await getDoc(ref);

  await setDoc(
    ref,
    {
      ...stripUndefined(data),
      updatedAt: serverTimestamp(),
      ...(snap.exists() ? {} : { createdAt: serverTimestamp() }),
    },
    { merge: true },
  );
}
