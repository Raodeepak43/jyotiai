"use client";

import { OnboardingShell } from "@/components/onboarding/OnboardingShell";
import type { BirthDetails } from "@/lib/types/onboarding";
import type { KundliGenerateResponse } from "@/lib/types/kundli";

type OnboardingCompleteStepProps = {
  details: BirthDetails;
  result: KundliGenerateResponse;
};

export function OnboardingCompleteStep({
  details,
  result,
}: OnboardingCompleteStepProps) {
  return (
    <OnboardingShell
      title="Your kundli is ready"
      subtitle={result.message}
    >
      <div className="flex flex-1 flex-col gap-6">
        <div className="rounded-card border border-line bg-card p-6">
          <p className="text-xs font-medium tracking-[0.14em] text-gold-dim uppercase">
            Saved profile
          </p>
          <p className="mt-3 text-2xl text-cream">{details.name}</p>
          <dl className="mt-6 space-y-3 text-sm">
            <div className="flex justify-between gap-4 border-b border-line pb-3">
              <dt className="text-muted">Date of birth</dt>
              <dd className="text-cream">{details.dateOfBirth}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-line pb-3">
              <dt className="text-muted">Time of birth</dt>
              <dd className="text-cream">{details.timeOfBirth}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Place</dt>
              <dd className="max-w-[60%] text-right text-cream">
                {details.place.label}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-card border border-gold/30 bg-ink-2 p-6">
          <p className="text-xs font-medium tracking-[0.14em] text-gold-dim uppercase">
            Chart preview
          </p>
          <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted">Lagna</p>
              <p className="mt-1 text-cream">{result.chart.lagna}</p>
            </div>
            <div>
              <p className="text-muted">Moon sign</p>
              <p className="mt-1 text-cream">{result.chart.moonSign}</p>
            </div>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-muted">
            The full North-Indian diamond chart and AI agent readings are the
            next screens to build.
          </p>
        </div>
      </div>
    </OnboardingShell>
  );
}
