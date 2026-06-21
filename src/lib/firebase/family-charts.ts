import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { normalizeBirthTime } from "@/lib/birth-details";
import { getFirebaseDb, parseFirestoreDate } from "@/lib/firebase/config";
import type { FamilyChart } from "@/lib/types/app";
import type { BirthDetails } from "@/lib/types/onboarding";

type FamilyChartInput = Omit<
  FamilyChart,
  "id" | "createdAt" | "updatedAt"
> & {
  chartSummary?: FamilyChart["chartSummary"];
};

function familyChartsRef(uid: string) {
  return collection(getFirebaseDb(), "users", uid, "familyCharts");
}

function toFamilyChart(id: string, data: Record<string, unknown>): FamilyChart | null {
  if (
    typeof data.label !== "string" ||
    typeof data.name !== "string" ||
    typeof data.dateOfBirth !== "string" ||
    typeof data.timeOfBirth !== "string" ||
    !data.birthPlace
  ) {
    return null;
  }

  const birthPlace = data.birthPlace as FamilyChart["birthPlace"];

  return {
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
    createdAt: parseFirestoreDate(data.createdAt),
    updatedAt: parseFirestoreDate(data.updatedAt),
  };
}

export async function listFamilyCharts(uid: string): Promise<FamilyChart[]> {
  const snap = await getDocs(
    query(familyChartsRef(uid), orderBy("createdAt", "desc")),
  );

  return snap.docs
    .map((docSnap) => toFamilyChart(docSnap.id, docSnap.data()))
    .filter((chart): chart is FamilyChart => chart !== null);
}

export async function getFamilyChart(
  uid: string,
  chartId: string,
): Promise<FamilyChart | null> {
  const snap = await getDoc(doc(familyChartsRef(uid), chartId));
  if (!snap.exists()) {
    return null;
  }

  return toFamilyChart(snap.id, snap.data());
}

export async function createFamilyChart(
  uid: string,
  input: FamilyChartInput,
): Promise<string> {
  const ref = await addDoc(familyChartsRef(uid), {
    label: input.label.trim(),
    ...(input.relation?.trim() ? { relation: input.relation.trim() } : {}),
    name: input.name.trim(),
    dateOfBirth: input.dateOfBirth,
    timeOfBirth: normalizeBirthTime(input.timeOfBirth),
    birthPlace: {
      label: input.birthPlace.label,
      latitude: input.birthPlace.latitude,
      longitude: input.birthPlace.longitude,
    },
    ...(input.chartSummary ? { chartSummary: input.chartSummary } : {}),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return ref.id;
}

export async function updateFamilyChart(
  uid: string,
  chartId: string,
  input: Partial<FamilyChartInput>,
): Promise<void> {
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (input.label !== undefined) payload.label = input.label.trim();
  if (input.relation !== undefined) {
    const relation = input.relation.trim();
    payload.relation = relation ? relation : deleteField();
  }
  if (input.name !== undefined) payload.name = input.name.trim();
  if (input.dateOfBirth !== undefined) payload.dateOfBirth = input.dateOfBirth;
  if (input.timeOfBirth !== undefined) {
    payload.timeOfBirth = normalizeBirthTime(input.timeOfBirth);
  }
  if (input.birthPlace !== undefined) {
    payload.birthPlace = {
      label: input.birthPlace.label,
      latitude: input.birthPlace.latitude,
      longitude: input.birthPlace.longitude,
    };
  }
  if (input.chartSummary !== undefined) payload.chartSummary = input.chartSummary;

  await updateDoc(doc(familyChartsRef(uid), chartId), payload);
}

export async function deleteFamilyChart(
  uid: string,
  chartId: string,
): Promise<void> {
  await deleteDoc(doc(familyChartsRef(uid), chartId));
}

export function birthDetailsToFamilyChartInput(
  label: string,
  details: BirthDetails,
  relation?: string,
): FamilyChartInput {
  return {
    label,
    relation,
    name: details.name,
    dateOfBirth: details.dateOfBirth,
    timeOfBirth: details.timeOfBirth,
    birthPlace: details.place,
  };
}
