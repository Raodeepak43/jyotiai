"use client";

import { useRouter } from "next/navigation";
import { ReactNode, useEffect } from "react";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useAuth } from "@/providers/AuthProvider";

type AuthGuardProps = {
  children: ReactNode;
  redirectTo?: string;
};

export function AuthGuard({
  children,
  redirectTo = "/onboarding",
}: AuthGuardProps) {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const { profile, isLoading: profileLoading } = useUserProfile();

  const isLoading = authLoading || profileLoading;
  const isAuthed = Boolean(user);
  const onboardingComplete = profile?.onboardingComplete === true;

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (!isAuthed || !onboardingComplete) {
      router.replace(redirectTo);
    }
  }, [isAuthed, isLoading, onboardingComplete, redirectTo, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-ink text-sm text-muted">
        Loading…
      </div>
    );
  }

  if (!isAuthed || !onboardingComplete) {
    return null;
  }

  return <>{children}</>;
}
