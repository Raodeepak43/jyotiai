import type { FamilyChart, UserProfile } from "@/lib/types/app";
import type { LifeProfile } from "@/soul/life-profile";

export type ProfileLoaderInput = {
  profile: UserProfile;
  storedLifeProfile?: LifeProfile;
  storedSoulExtras?: Record<string, unknown>;
  familyCharts?: FamilyChart[];
};

export type LoadedProfiles = {
  profile: UserProfile;
  storedLifeProfile?: LifeProfile;
  storedSoulExtras?: Record<string, unknown>;
  familyCharts: FamilyChart[];
};

export function loadProfilesFromBundle(input: ProfileLoaderInput): LoadedProfiles {
  return {
    profile: input.profile,
    storedLifeProfile: input.storedLifeProfile,
    storedSoulExtras: input.storedSoulExtras,
    familyCharts: input.familyCharts ?? [],
  };
}
