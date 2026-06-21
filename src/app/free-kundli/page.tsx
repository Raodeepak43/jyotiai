"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { PlaceAutocomplete } from "@/components/ui/PlaceAutocomplete";
import { KundliDiamondChart } from "@/components/ui/KundliDiamondChart";
import type { BirthPlace } from "@/lib/types/onboarding";
import type { KundliGenerateResponse } from "@/lib/types/kundli";

export default function FreeKundliPage() {
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [timeOfBirth, setTimeOfBirth] = useState("");
  const [place, setPlace] = useState<BirthPlace | null>(null);
  const [placeError, setPlaceError] = useState<string>();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [result, setResult] = useState<KundliGenerateResponse | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (!place) {
      setPlaceError("Select your birth place from the suggestions.");
      return;
    }

    setPlaceError(undefined);
    setIsLoading(true);
    setError(undefined);

    try {
      const response = await fetch("/api/kundli/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Guest",
          dateOfBirth,
          timeOfBirth,
          birthPlace: place,
        }),
      });

      const payload = (await response.json()) as
        | KundliGenerateResponse
        | { error?: string };

      if (!response.ok || !("chart" in payload)) {
        throw new Error(
          "error" in payload && payload.error
            ? payload.error
            : "Could not generate kundli.",
        );
      }

      setResult(payload);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Could not generate kundli.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-dvh bg-ink px-5 py-10 text-cream">
      <div className="mx-auto max-w-md">
        <h1 className="text-xl font-medium">
          Free kundli — instant, accurate
        </h1>
        <p className="mt-1.5 text-xs text-muted">
          Built on the same engine as the JyotiAI app.
        </p>

        {!result ? (
          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <div>
              <Label htmlFor="dob">Date of birth</Label>
              <Input
                id="dob"
                type="date"
                required
                value={dateOfBirth}
                onChange={(event) => setDateOfBirth(event.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="tob">Time of birth</Label>
              <Input
                id="tob"
                type="time"
                required
                value={timeOfBirth}
                onChange={(event) => setTimeOfBirth(event.target.value)}
              />
            </div>
            <div>
              <PlaceAutocomplete
                value={place}
                onChange={setPlace}
                error={placeError}
              />
            </div>
            {error && <p className="text-xs text-danger">{error}</p>}
            <Button type="submit" fullWidth disabled={isLoading}>
              {isLoading ? "Generating…" : "Generate free kundli"}
            </Button>
          </form>
        ) : (
          <div className="mt-6">
            <KundliDiamondChart className="mx-auto mb-4" />
            <Card className="mb-4 p-4 text-center text-xs">
              <p>
                Lagna: <strong>{result.chart.lagna}</strong>
              </p>
              <p className="mt-1">
                Moon: <strong>{result.chart.moonSign}</strong>
              </p>
              <p className="mt-1 text-muted">{result.chart.birthPlace}</p>
            </Card>
            <Button
              variant="secondary"
              fullWidth
              onClick={() => setResult(null)}
            >
              Generate another
            </Button>
          </div>
        )}

        <Card className="mt-6 p-3 text-center text-[11px]">
          Want an AI astrologer to explain it?{" "}
          <Link href="/onboarding" className="text-gold">
            Get the app
          </Link>
        </Card>
      </div>
    </div>
  );
}
