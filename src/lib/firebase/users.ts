import { getDoc } from "firebase/firestore";
import type { User } from "firebase/auth";
import { normalizeBirthTime } from "@/lib/birth-details";
import { isValidBirthPlace } from "@/lib/places/resolve-birth-place";
import { soulProfileSnapshotToFirestore } from "@/lib/soul/user-context";
import type { ChartSummary } from "@/lib/types/app";
import type { BirthDetails } from "@/lib/types/onboarding";
import type { KundliGenerateResponse } from "@/lib/types/kundli";
import { buildSoulProfile } from "@/soul";
import {
  patchUserDocument,
  upsertUserDocument,
  userDocRef,
} from "@/lib/firebase/user-doc";

function buildBirthProfile(user: User, details: BirthDetails, extras: Record<string, unknown> = {}) {
  if (!isValidBirthPlace(details.place)) {
    throw new Error(
      "Birth place coordinates are missing. Pick your city from the suggestions list.",
    );
  }

  return {
    name: details.name.trim(),
    dateOfBirth: details.dateOfBirth,
    timeOfBirth: normalizeBirthTime(details.timeOfBirth),
    birthPlace: {
      label: details.place.label.trim(),
      latitude: details.place.latitude,
      longitude: details.place.longitude,
    },
    onboardingComplete: false,
    ...(user.phoneNumber ? { phoneNumber: user.phoneNumber } : {}),
    ...(user.email ? { email: user.email } : {}),
    ...extras,
  };
}

export async function saveUserBirthProfile(
  user: User,
  details: BirthDetails,
  language?: string,
): Promise<void> {
  await user.getIdToken(true);
  const profile = buildBirthProfile(user, details, language ? { language } : {});
  await upsertUserDocument(user.uid, profile);
}

function parseBirthDetailsFromDoc(
  data: Record<string, unknown>,
): BirthDetails | null {
  if (
    typeof data.name !== "string" ||
    typeof data.dateOfBirth !== "string" ||
    typeof data.timeOfBirth !== "string" ||
    !data.birthPlace
  ) {
    return null;
  }

  const place = data.birthPlace as BirthDetails["place"];
  if (
    typeof place.label !== "string" ||
    typeof place.latitude !== "number" ||
    typeof place.longitude !== "number"
  ) {
    return null;
  }

  return {
    name: data.name,
    dateOfBirth: data.dateOfBirth,
    timeOfBirth: data.timeOfBirth,
    place,
  };
}

export async function getUserBirthProfile(
  uid: string,
): Promise<BirthDetails | null> {
  const snap = await getDoc(userDocRef(uid));
  if (!snap.exists()) {
    return null;
  }

  return parseBirthDetailsFromDoc(snap.data());
}

/** Birth details saved but onboarding not finished — resume at kundli generation. */
export async function getIncompleteOnboardingBirthDetails(
  uid: string,
): Promise<BirthDetails | null> {
  const snap = await getDoc(userDocRef(uid));
  if (!snap.exists()) {
    return null;
  }

  const data = snap.data();
  if (data.onboardingComplete === true) {
    return null;
  }

  return parseBirthDetailsFromDoc(data);
}

export async function completeOnboardingWithChart(
  uid: string,
  birthDetails: BirthDetails,
  result: KundliGenerateResponse,
  language?: string,
): Promise<void> {
  const chartSummary: ChartSummary = {
    lagna: result.chart.lagna,
    moonSign: result.chart.moonSign,
    birthPlace: result.chart.birthPlace,
    status: result.status,
    sunSign: result.chart.sunSign,
    nakshatra: result.chart.nakshatra,
    currentDasha: result.chart.currentDasha,
    dashas: result.chart.dashas,
  };

  const soul = buildSoulProfile(
    {
      uid,
      name: birthDetails.name,
      dateOfBirth: birthDetails.dateOfBirth,
      timeOfBirth: birthDetails.timeOfBirth,
      birthPlace: birthDetails.place,
      onboardingComplete: true,
      ...(language ? { language } : {}),
    },
    {
      lagna: result.chart.lagna,
      moonSign: result.chart.moonSign,
      sunSign: result.chart.sunSign,
      dashas: result.chart.currentDasha
        ? [result.chart.currentDasha, ...(result.chart.dashas ?? [])]
        : result.chart.dashas,
    },
  );

  await patchUserDocument(uid, {
    chartSummary,
    soulProfile: soulProfileSnapshotToFirestore(soul),
    onboardingComplete: true,
  });
}

export async function updateUserBirthProfile(
  user: User,
  details: BirthDetails,
): Promise<void> {
  await patchUserDocument(
    user.uid,
    buildBirthProfile(user, details, { onboardingComplete: true }),
  );
}

export async function markOnboardingComplete(user: User): Promise<void> {
  await patchUserDocument(user.uid, { onboardingComplete: true });
}
