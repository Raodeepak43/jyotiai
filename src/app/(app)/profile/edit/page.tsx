"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { PlaceAutocomplete } from "@/components/ui/PlaceAutocomplete";
import { updateUserBirthProfile } from "@/lib/firebase/users";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useAuth } from "@/providers/AuthProvider";
import type { BirthPlace } from "@/lib/types/onboarding";

export default function EditProfilePage() {
  const { user } = useAuth();
  const { profile } = useUserProfile();
  const [name, setName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [timeOfBirth, setTimeOfBirth] = useState("");
  const [place, setPlace] = useState<BirthPlace | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string>();
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setName(profile.name);
    setDateOfBirth(profile.dateOfBirth);
    setTimeOfBirth(profile.timeOfBirth);
    setPlace(profile.birthPlace);
  }, [profile]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!user || !place) return;

    setIsSaving(true);
    setError(undefined);
    setSaved(false);

    try {
      await updateUserBirthProfile(user, {
        name: name.trim(),
        dateOfBirth,
        timeOfBirth,
        place,
      });
      setSaved(true);
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Could not save profile.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <AppShell showNav={false}>
      <Link href="/profile" className="mb-4 text-xs text-muted">
        ← Profile
      </Link>
      <h1 className="mb-4 text-base font-medium">Edit profile</h1>
      <form className="flex flex-1 flex-col gap-4" onSubmit={handleSubmit}>
        <div>
          <Label htmlFor="name">Full name</Label>
          <Input
            id="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </div>
        <div>
          <Label htmlFor="dob">Date of birth</Label>
          <Input
            id="dob"
            type="date"
            value={dateOfBirth}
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
        <div>
          <PlaceAutocomplete value={place} onChange={setPlace} />
          {!place && (
            <p className="mt-2 text-[11px] text-danger">
              Astrological accuracy may be reduced without a precise place of birth.
            </p>
          )}
        </div>
        {error && <p className="text-xs text-danger">{error}</p>}
        {saved && <p className="text-xs text-success">Profile saved.</p>}
        <div className="mt-auto">
          <Button type="submit" fullWidth disabled={isSaving}>
            {isSaving ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </form>
    </AppShell>
  );
}
