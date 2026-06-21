"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { OnboardingShell } from "@/components/onboarding/OnboardingShell";

type EmailAuthStepProps = {
  onSubmit: (email: string, password: string, mode: "sign-in" | "sign-up") => Promise<void>;
  onBack: () => void;
  isLoading: boolean;
  error?: string;
};

export function EmailAuthStep({
  onSubmit,
  onBack,
  isLoading,
  error,
}: EmailAuthStepProps) {
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-up");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    await onSubmit(email.trim(), password, mode);
  }

  return (
    <OnboardingShell
      title={mode === "sign-up" ? "Create your account" : "Sign in with email"}
      subtitle="Use a password with at least 6 characters."
    >
      <form className="flex flex-1 flex-col" onSubmit={handleSubmit}>
        <div className="space-y-6">
          <div>
            <Label htmlFor="email">Email address</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete={
                mode === "sign-up" ? "new-password" : "current-password"
              }
              placeholder="At least 6 characters"
              minLength={6}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>
          {error && <p className="text-sm text-danger">{error}</p>}
        </div>

        <div className="mt-6 flex items-center justify-between text-sm">
          <button
            type="button"
            className="text-muted transition-colors hover:text-cream"
            onClick={onBack}
          >
            Back
          </button>
          <button
            type="button"
            className="text-gold transition-colors hover:text-[#ecc77a]"
            onClick={() =>
              setMode((current) =>
                current === "sign-up" ? "sign-in" : "sign-up",
              )
            }
          >
            {mode === "sign-up"
              ? "Already have an account?"
              : "Need an account?"}
          </button>
        </div>

        <div className="mt-auto pt-10">
          <Button
            type="submit"
            fullWidth
            disabled={isLoading || !email.trim() || password.length < 6}
          >
            {isLoading
              ? "Please wait…"
              : mode === "sign-up"
                ? "Create account"
                : "Sign in"}
          </Button>
        </div>
      </form>
    </OnboardingShell>
  );
}
