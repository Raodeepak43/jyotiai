"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { PlaceAutocomplete } from "@/components/ui/PlaceAutocomplete";
import {
  birthDetailsToFamilyChartInput,
  createFamilyChart,
} from "@/lib/firebase/family-charts";
import { useAuth } from "@/providers/AuthProvider";
import type { BirthPlace } from "@/lib/types/onboarding";

const RELATIONS = ["Spouse", "Child", "Parent", "Other"];

export default function AddChartPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [relation, setRelation] = useState("Spouse");
  const [name, setName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [timeOfBirth, setTimeOfBirth] = useState("");
  const [place, setPlace] = useState<BirthPlace | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!user || !place) return;

    setLoading(true);
    setError(undefined);

    try {
      const input = birthDetailsToFamilyChartInput(
        relation,
        { name, dateOfBirth, timeOfBirth, place },
        relation.toLowerCase(),
      );
      const id = await createFamilyChart(user.uid, input);
      router.push(`/charts/${id}`);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Save failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell>
      <h1 className="mb-3 text-base font-medium">Add a chart</h1>
      <div className="mb-4 flex flex-wrap gap-2">
        {RELATIONS.map((item) => (
          <button key={item} type="button" onClick={() => setRelation(item)}>
            <Chip variant={relation === item ? "gold" : "outline"}>{item}</Chip>
          </button>
        ))}
      </div>
      <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-4">
        <div>
          <Label htmlFor="name">Name</Label>
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div>
          <Label htmlFor="dob">Date of birth</Label>
          <Input id="dob" type="date" value={dateOfBirth} onChange={(e) => setDateOfBirth(e.target.value)} required />
        </div>
        <div>
          <Label htmlFor="tob">Time of birth</Label>
          <Input id="tob" type="time" value={timeOfBirth} onChange={(e) => setTimeOfBirth(e.target.value)} required />
        </div>
        <PlaceAutocomplete value={place} onChange={setPlace} />
        {error && <p className="text-xs text-danger">{error}</p>}
        <div className="mt-auto">
          <Button type="submit" fullWidth disabled={loading || !place}>
            {loading ? "Saving…" : "Save chart"}
          </Button>
        </div>
      </form>
    </AppShell>
  );
}
