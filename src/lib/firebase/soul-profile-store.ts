import { patchUserDocument } from "@/lib/firebase/user-doc";
import type { UserProfile } from "@/lib/types/app";
import {
  lifeProfileToFirestore,
  soulProfileSnapshotToFirestore,
} from "@/lib/soul/user-context";
import { buildSoulProfile, type LifeProfile } from "@/soul";

export async function saveSoulProfileSnapshot(
  uid: string,
  profile: UserProfile,
  chartExtras?: Record<string, unknown>,
): Promise<void> {
  const soul = buildSoulProfile(profile, chartExtras);
  await patchUserDocument(uid, {
    soulProfile: soulProfileSnapshotToFirestore(soul),
  });
}

export async function saveLifeProfile(
  uid: string,
  lifeProfile: LifeProfile,
): Promise<void> {
  await patchUserDocument(uid, {
    lifeProfile: lifeProfileToFirestore(lifeProfile),
  });
}
