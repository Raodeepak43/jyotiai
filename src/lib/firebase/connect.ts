import { enableNetwork } from "firebase/firestore";
import {
  getFirebaseApp,
  getFirebaseAuth,
  getFirebaseDb,
  isFirebaseConfigured,
} from "@/lib/firebase/config";

let connected = false;

/** Initialize Firebase Auth + Firestore and enable network (browser only). */
export async function connectFirebaseClient(): Promise<boolean> {
  if (typeof window === "undefined" || !isFirebaseConfigured()) {
    return false;
  }

  if (connected) {
    return true;
  }

  getFirebaseApp();
  getFirebaseAuth();
  const db = getFirebaseDb();

  try {
    await enableNetwork(db);
    connected = true;
    return true;
  } catch {
    connected = true;
    return true;
  }
}

export function isFirebaseClientConnected(): boolean {
  return connected;
}
