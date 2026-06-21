"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { User } from "firebase/auth";
import { Button } from "@/components/ui/Button";
import { OnboardingShell } from "@/components/onboarding/OnboardingShell";
import {
  completeOnboardingWithChart,
  getUserBirthProfile,
} from "@/lib/firebase/users";
import type { BirthDetails } from "@/lib/types/onboarding";
import type { KundliGenerateResponse } from "@/lib/types/kundli";

const STATUS_MESSAGES = [
  "Calculating your lagna…",
  "Mapping graha positions…",
  "Aligning nakshatra details…",
  "Preparing your chart…",
];

type GeneratingStepProps = {
  user: User;
  details: BirthDetails | null;
  language?: string;
  onComplete: (result: KundliGenerateResponse) => void;
};

function getErrorMessage(error: unknown, phase: "generate" | "save"): string {
  if (phase === "save") {
    if (error instanceof Error) {
      if (
        error.message.includes("permission-denied") ||
        error.message.includes("Missing or insufficient permissions")
      ) {
        return "Couldn't save your chart — permission denied. Try again or contact support.";
      }
      return `Couldn't save your chart — ${error.message}`;
    }
    return "Couldn't save your chart. Check your connection and try again.";
  }

  return error instanceof Error
    ? error.message
    : "Could not generate your kundli.";
}

export function GeneratingStep({
  user,
  details,
  language,
  onComplete,
}: GeneratingStepProps) {
  const [messageIndex, setMessageIndex] = useState(0);
  const [error, setError] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const generatedPayloadRef = useRef<KundliGenerateResponse | null>(null);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setMessageIndex((current) => (current + 1) % STATUS_MESSAGES.length);
    }, 1400);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedSeconds((current) => current + 1);
    }, 1000);

    return () => window.clearInterval(timer);
  }, [attempt]);

  useEffect(() => {
    const controller = new AbortController();
    let settled = false;

    async function generateKundli() {
      setError(undefined);
      setElapsedSeconds(0);

      try {
        const birthDetails = details ?? (await getUserBirthProfile(user.uid));

        if (!birthDetails) {
          throw new Error(
            "Birth details not found. Go back and enter them again.",
          );
        }

        let payload = generatedPayloadRef.current;

        if (!payload) {
          const response = await fetch("/api/kundli/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: controller.signal,
            body: JSON.stringify({
              name: birthDetails.name,
              dateOfBirth: birthDetails.dateOfBirth,
              timeOfBirth: birthDetails.timeOfBirth,
              birthPlace: birthDetails.place,
            }),
          });

          const json = (await response.json()) as
            | KundliGenerateResponse
            | { error?: string };

          if (!response.ok || !("chart" in json)) {
            throw new Error(
              "error" in json && json.error
                ? json.error
                : "Could not generate your kundli.",
            );
          }

          payload = json;
          generatedPayloadRef.current = payload;
        }

        try {
          await completeOnboardingWithChart(
            user.uid,
            birthDetails,
            payload,
            language,
          );
        } catch (saveError) {
          console.error("Onboarding chart save failed:", saveError);
          throw saveError;
        }

        generatedPayloadRef.current = null;

        if (!settled) {
          onComplete(payload);
        }
      } catch (generateError) {
        if (controller.signal.aborted || settled) {
          return;
        }

        const phase =
          generatedPayloadRef.current !== null ? "save" : "generate";
        setError(getErrorMessage(generateError, phase));
      }
    }

    void generateKundli();

    return () => {
      settled = true;
      controller.abort();
    };
  }, [attempt, details, language, onComplete, user]);

  const handleRetry = useCallback(() => {
    setAttempt((current) => current + 1);
  }, []);

  const isSaveError = Boolean(error?.startsWith("Couldn't save your chart"));

  return (
    <OnboardingShell
      title="Generating your kundli…"
      subtitle="Mapping your birth chart across the grahas. This usually takes a few moments."
    >
      <div className="flex flex-1 flex-col items-center justify-center py-16">
        <div className="relative flex h-40 w-40 items-center justify-center">
          <div className="absolute inset-0 rounded-full border border-line" />
          <div className="absolute inset-3 rounded-full border border-gold/30 animate-orbit" />
          <div className="absolute inset-8 rounded-full border border-gold/50" />
          <div className="h-3 w-3 rounded-full bg-gold animate-pulse-gold" />
        </div>

        <p className="mt-10 text-center font-devanagari text-lg text-cream">
          आपकी कुंडली तैयार हो रही है…
        </p>
        <p className="mt-3 min-h-5 text-center text-sm text-gold">
          {error ? "Something went wrong." : STATUS_MESSAGES[messageIndex]}
        </p>
        {!error && (
          <p className="mt-2 text-xs text-muted">{elapsedSeconds}s elapsed</p>
        )}

        {error && (
          <div className="mt-8 w-full max-w-sm space-y-4">
            <p className="rounded-card border border-saffron/40 bg-card px-4 py-3 text-center text-sm text-danger">
              {error}
            </p>
            <Button fullWidth onClick={handleRetry}>
              {isSaveError ? "Retry save" : "Try again"}
            </Button>
          </div>
        )}
      </div>
    </OnboardingShell>
  );
}
