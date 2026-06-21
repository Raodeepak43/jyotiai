"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { listFamilyCharts } from "@/lib/firebase/family-charts";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useAuth } from "@/providers/AuthProvider";
import type { FamilyChart } from "@/lib/types/app";

export default function MatchSetupPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { profile, isLoading: profileLoading } = useUserProfile();
  const [charts, setCharts] = useState<FamilyChart[]>([]);
  const [selectedId, setSelectedId] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [hint, setHint] = useState<string>();

  const canProceed = Boolean(selectedId && profile);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(undefined);

    void listFamilyCharts(user.uid)
      .then(setCharts)
      .catch((loadError) => {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load family charts.",
        );
        setCharts([]);
      })
      .finally(() => setLoading(false));
  }, [user]);

  function proceed() {
    if (!profile) {
      setHint("Complete your profile before checking compatibility.");
      return;
    }
    if (!selectedId) {
      setHint(
        charts.length
          ? "Select a chart from Family Vault to compare."
          : "Add a chart in Family Vault first.",
      );
      return;
    }
    setHint(undefined);
    sessionStorage.setItem("jyotiai_match_b", selectedId);
    router.push("/match/result");
  }

  if (profileLoading || loading) {
    return (
      <AppShell>
        <p className="text-center text-sm text-muted">Loading charts…</p>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <h1 className="mb-3.5 text-base font-medium">
        Check compatibility
      </h1>
      {profile && (
        <Card className="mb-3 flex items-center gap-2.5 p-3.5">
          <Avatar label={profile.name} />
          <div>
            <p className="text-xs">Your chart</p>
            <p className="text-[10px] text-muted">{profile.name}</p>
          </div>
        </Card>
      )}
      {!profile && (
        <Card className="mb-3 border-dashed p-3 text-center text-xs text-muted">
          Complete your profile before checking compatibility.
        </Card>
      )}
      <p className="mb-2 text-[11px] text-muted">Select proposal&apos;s chart</p>
      {error && <p className="mb-2 text-xs text-danger">{error}</p>}
      {charts.map((chart) => (
        <button
          key={chart.id}
          type="button"
          onClick={() => setSelectedId(chart.id)}
          className={[
            "mb-2 w-full rounded-card border p-3 text-left text-xs",
            selectedId === chart.id ? "border-gold bg-card" : "border-line bg-ink-2",
          ].join(" ")}
        >
          {chart.name} · {chart.relation ?? chart.label}
        </button>
      ))}
      {!charts.length && !error && (
        <Card className="mb-4 border-dashed p-3 text-center text-xs text-muted">
          Add a chart in Family Vault first
        </Card>
      )}
      <div className="mt-auto">
        {hint && <p className="mb-2 text-center text-[11px] text-danger">{hint}</p>}
        <Button fullWidth disabled={!canProceed} onClick={proceed}>
          Check compatibility
        </Button>
      </div>
    </AppShell>
  );
}
