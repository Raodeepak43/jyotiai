"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { OnboardingShell } from "@/components/onboarding/OnboardingShell";

type PhoneStepProps = {
  onSendOtp: (phoneNumber: string) => Promise<void>;
  onBack?: () => void;
  isLoading: boolean;
  error?: string;
  recaptchaContainerId: string;
};

export function PhoneStep({
  onSendOtp,
  onBack,
  isLoading,
  error,
  recaptchaContainerId,
}: PhoneStepProps) {
  const [phone, setPhone] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const digits = phone.replace(/\D/g, "");
    if (digits.length !== 10) {
      return;
    }
    await onSendOtp(`+91${digits}`);
  }

  return (
    <OnboardingShell
      title="Verify your number"
      subtitle="We'll text you a one-time code."
    >
      <form className="flex flex-1 flex-col" onSubmit={handleSubmit}>
        <div>
          <Label htmlFor="phone">Mobile number</Label>
          <div className="flex gap-3">
            <div className="flex h-12 w-20 items-center justify-center rounded-card border border-line bg-ink-2 text-sm text-muted">
              +91
            </div>
            <Input
              id="phone"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder="98765 43210"
              maxLength={10}
              value={phone}
              onChange={(event) =>
                setPhone(event.target.value.replace(/\D/g, "").slice(0, 10))
              }
            />
          </div>
          {error && <p className="mt-3 text-sm text-danger">{error}</p>}
        </div>

        <div id={recaptchaContainerId} className="hidden" aria-hidden="true" />

        {onBack && (
          <button
            type="button"
            className="mt-6 text-sm text-muted transition-colors hover:text-cream"
            onClick={onBack}
          >
            Back to sign-in options
          </button>
        )}

        <div className="mt-auto pt-10">
          <Button
            type="submit"
            fullWidth
            disabled={isLoading || phone.length !== 10}
          >
            {isLoading ? "Sending code…" : "Send OTP"}
          </Button>
        </div>
      </form>
    </OnboardingShell>
  );
}
