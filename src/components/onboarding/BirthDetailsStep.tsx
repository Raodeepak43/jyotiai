"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import {
  PlaceAutocomplete,
  resolvePlaceAutocompleteQuery,
} from "@/components/ui/PlaceAutocomplete";
import { StepDots } from "@/components/ui/StepDots";
import { OnboardingShell } from "@/components/onboarding/OnboardingShell";
import { isValidBirthPlace } from "@/lib/places/resolve-birth-place";
import type { BirthDetails, BirthPlace } from "@/lib/types/onboarding";

type BirthDetailsStepProps = {
  onSubmit: (details: BirthDetails) => Promise<void>;
  isLoading: boolean;
  error?: string;
};

export function BirthDetailsStep({
  onSubmit,
  isLoading,
  error,
}: BirthDetailsStepProps) {
  const [name, setName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [timeOfBirth, setTimeOfBirth] = useState("");
  const [place, setPlace] = useState<BirthPlace | null>(null);
  const [placeQuery, setPlaceQuery] = useState("");
  const [placeError, setPlaceError] = useState<string>();
  const [isResolvingPlace, setIsResolvingPlace] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setIsResolvingPlace(true);
    setPlaceError(undefined);

    try {
      const resolvedPlace = isValidBirthPlace(place)
        ? place
        : await resolvePlaceAutocompleteQuery(placeQuery, place);

      if (!isValidBirthPlace(resolvedPlace)) {
        setPlaceError(
          "We couldn't confirm that location. Pick your city from the suggestions list.",
        );
        return;
      }

      setPlace(resolvedPlace);
      await onSubmit({
        name: name.trim(),
        dateOfBirth,
        timeOfBirth,
        place: resolvedPlace,
      });
    } finally {
      setIsResolvingPlace(false);
    }
  }

  const isSaving = isLoading || isResolvingPlace;

  return (
    <OnboardingShell
      title="Your birth details"
      subtitle="We need this once, for an accurate kundli."
    >
      <StepDots active={2} />
      <form className="flex flex-1 flex-col gap-6" onSubmit={handleSubmit}>
        <div>
          <Label htmlFor="name">Full name</Label>
          <Input
            id="name"
            autoComplete="name"
            placeholder="As you'd like it on your chart"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <Label htmlFor="dob">Date of birth</Label>
            <Input
              id="dob"
              type="date"
              value={dateOfBirth}
              max={new Date().toISOString().split("T")[0]}
              onChange={(event) => setDateOfBirth(event.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="tob">Time of birth</Label>
            <Input
              id="tob"
              type="time"
              value={timeOfBirth}
              onChange={(event) => setTimeOfBirth(event.target.value)}
              required
            />
          </div>
        </div>

        <PlaceAutocomplete
          value={place}
          onChange={setPlace}
          onQueryChange={setPlaceQuery}
          error={placeError}
        />

        {error && <p className="text-sm text-danger">{error}</p>}

        <div className="mt-auto pt-4">
          <Button
            type="submit"
            fullWidth
            disabled={
              isSaving ||
              !name.trim() ||
              !dateOfBirth ||
              !timeOfBirth ||
              (!isValidBirthPlace(place) && placeQuery.trim().length < 2)
            }
          >
            {isSaving ? "Saving…" : "Continue"}
          </Button>
        </div>
      </form>
    </OnboardingShell>
  );
}
