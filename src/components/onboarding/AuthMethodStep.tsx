"use client";

import { Button } from "@/components/ui/Button";
import { OnboardingShell } from "@/components/onboarding/OnboardingShell";
import type { AuthMethod } from "@/lib/types/onboarding";

type AuthMethodStepProps = {
  onSelect: (method: AuthMethod) => void;
};

export function AuthMethodStep({ onSelect }: AuthMethodStepProps) {
  return (
    <OnboardingShell
      title="Welcome to JyotiAI"
      subtitle="Sign in to generate your kundli and meet your AI astrologers."
    >
      <div className="flex flex-1 flex-col gap-4">
        <Button fullWidth onClick={() => onSelect("phone")}>
          Continue with phone
        </Button>
        <Button
          fullWidth
          variant="secondary"
          onClick={() => onSelect("email")}
        >
          Continue with email
        </Button>
        <Button
          fullWidth
          variant="secondary"
          onClick={() => onSelect("google")}
        >
          Continue with Google
        </Button>
      </div>
    </OnboardingShell>
  );
}
