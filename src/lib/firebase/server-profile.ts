import { toUserProfile } from "@/lib/firebase/settings";
import type { FamilyChart, UserProfile } from "@/lib/types/app";
import type { LifeProfile } from "@/soul";

type FirestoreField = {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: string;
  booleanValue?: boolean;
  mapValue?: { fields?: Record<string, FirestoreField> };
  arrayValue?: { values?: FirestoreField[] };
  timestampValue?: string;
};

type FirestoreDocument = {
  name?: string;
  fields?: Record<string, FirestoreField>;
};

type FirestoreList = {
  documents?: FirestoreDocument[];
};

function parseField(field: FirestoreField | undefined): unknown {
  if (!field) return undefined;
  if (field.stringValue !== undefined) return field.stringValue;
  if (field.integerValue !== undefined) return Number(field.integerValue);
  if (field.doubleValue !== undefined) return Number(field.doubleValue);
  if (field.booleanValue !== undefined) return field.booleanValue;
  if (field.timestampValue !== undefined) return field.timestampValue;
  if (field.mapValue?.fields) {
    const map: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(field.mapValue.fields)) {
      map[key] = parseField(value);
    }
    return map;
  }
  if (field.arrayValue?.values) {
    return field.arrayValue.values.map((value) => parseField(value));
  }
  return undefined;
}

function parseDocument(doc: FirestoreDocument): Record<string, unknown> {
  const data: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(doc.fields ?? {})) {
    data[key] = parseField(value);
  }
  return data;
}

function documentId(doc: FirestoreDocument): string | undefined {
  if (!doc.name) return undefined;
  const parts = doc.name.split("/");
  return parts.at(-1);
}

async function firestoreGet(
  path: string,
  idToken: string,
): Promise<Response> {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/${path}`;
  return fetch(url, { headers: { Authorization: `Bearer ${idToken}` } });
}

export type ServerUserBundle = {
  profile: UserProfile | null;
  lifeProfile?: LifeProfile;
  soulExtras?: Record<string, unknown>;
  familyCharts: FamilyChart[];
};

export async function loadServerUserBundle(
  uid: string,
  idToken: string,
): Promise<ServerUserBundle> {
  const userResponse = await firestoreGet(`users/${uid}`, idToken);
  if (!userResponse.ok) {
    return { profile: null, familyCharts: [] };
  }

  const userDoc = (await userResponse.json()) as FirestoreDocument;
  const userData = parseDocument(userDoc);
  const profile = toUserProfile(uid, userData);

  const lifeProfile = userData.lifeProfile as LifeProfile | undefined;
  const soulProfile = userData.soulProfile as Record<string, unknown> | undefined;
  const soulExtras =
    soulProfile && typeof soulProfile === "object"
      ? ((soulProfile.chartData as Record<string, unknown> | undefined) ?? {})
      : undefined;

  const familyResponse = await firestoreGet(`users/${uid}/familyCharts`, idToken);
  let familyCharts: FamilyChart[] = [];

  if (familyResponse.ok) {
    const list = (await familyResponse.json()) as FirestoreList;
    const parsed: FamilyChart[] = [];

    for (const doc of list.documents ?? []) {
      const id = documentId(doc);
      const data = parseDocument(doc);
      if (!id) continue;

      const birthPlace = data.birthPlace as FamilyChart["birthPlace"] | undefined;
      if (
        typeof data.label !== "string" ||
        typeof data.name !== "string" ||
        typeof data.dateOfBirth !== "string" ||
        typeof data.timeOfBirth !== "string" ||
        !birthPlace
      ) {
        continue;
      }

      parsed.push({
        id,
        label: data.label,
        relation: typeof data.relation === "string" ? data.relation : undefined,
        name: data.name,
        dateOfBirth: data.dateOfBirth,
        timeOfBirth: data.timeOfBirth,
        birthPlace,
        chartSummary:
          data.chartSummary && typeof data.chartSummary === "object"
            ? (data.chartSummary as FamilyChart["chartSummary"])
            : undefined,
      });
    }

    familyCharts = parsed;
  }

  return {
    profile,
    lifeProfile,
    soulExtras,
    familyCharts,
  };
}
