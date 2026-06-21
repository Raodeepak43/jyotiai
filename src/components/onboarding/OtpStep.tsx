"use client";

import { FormEvent, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { OnboardingShell } from "@/components/onboarding/OnboardingShell";

type OtpStepProps = {
  phoneNumber: string;
  onVerify: (otp: string) => Promise<void>;
  onResend: () => Promise<void>;
  onChangeNumber: () => void;
  isLoading: boolean;
  error?: string;
};

export function OtpStep({
  phoneNumber,
  onVerify,
  onResend,
  onChangeNumber,
  isLoading,
  error,
}: OtpStepProps) {
  const [otp, setOtp] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(30);

  useEffect(() => {
    if (secondsLeft <= 0) {
      return;
    }

    const timer = window.setInterval(() => {
      setSecondsLeft((current) => current - 1);
    }, 1000);

    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (otp.length !== 6) {
      return;
    }
    await onVerify(otp);
  }

  async function handleResend() {
    await onResend();
    setSecondsLeft(30);
    setOtp("");
  }

  return (
    <OnboardingShell
      title="Enter the 6-digit code"
      subtitle={`Sent to ${phoneNumber}. Standard SMS rates may apply.`}
    >
      <form className="flex flex-1 flex-col" onSubmit={handleSubmit}>
        <div>
          <Label htmlFor="otp">One-time password</Label>
          <Input
            id="otp"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="••••••"
            maxLength={6}
            value={otp}
            onChange={(event) =>
              setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
            }
          />
          {error && <p className="mt-3 text-sm text-danger">{error}</p>}
        </div>

        <div className="mt-6 flex items-center justify-between text-sm">
          <button
            type="button"
            className="text-muted transition-colors hover:text-cream"
            onClick={onChangeNumber}
          >
            Change number
          </button>
          {secondsLeft > 0 ? (
            <span className="text-muted">Resend in {secondsLeft}s</span>
          ) : (
            <button
              type="button"
              className="text-gold transition-colors hover:text-[#ecc77a]"
              onClick={handleResend}
              disabled={isLoading}
            >
              Resend OTP
            </button>
          )}
        </div>

        <div className="mt-auto pt-10">
          <Button type="submit" fullWidth disabled={isLoading || otp.length !== 6}>
            {isLoading ? "Verifying…" : "Verify & continue"}
          </Button>
        </div>
      </form>
    </OnboardingShell>
  );
}
