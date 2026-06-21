"use client";

import { doc, getDoc, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";
import { userDocRef } from "@/lib/firebase/user-doc";
import { toUserProfile } from "@/lib/firebase/settings";
import type { UserProfile } from "@/lib/types/app";
import { useAuth } from "@/providers/AuthProvider";

type UseUserProfileResult = {
  profile: UserProfile | null;
  isLoading: boolean;
  error: string | null;
};

export function useUserProfile(): UseUserProfileResult {
  const { user, isLoading: authLoading } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (!user) {
      setProfile(null);
      setError(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    const unsubscribe = onSnapshot(
      userDocRef(user.uid),
      (snap) => {
        if (!snap.exists()) {
          setProfile(null);
          setIsLoading(false);
          return;
        }

        setProfile(toUserProfile(user.uid, snap.data()) ?? null);
        setIsLoading(false);
      },
      (snapshotError) => {
        setError(snapshotError.message);
        setProfile(null);
        setIsLoading(false);
      },
    );

    return unsubscribe;
  }, [authLoading, user]);

  return {
    profile,
    isLoading: authLoading || isLoading,
    error,
  };
}
