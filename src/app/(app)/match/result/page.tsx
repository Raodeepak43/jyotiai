"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { runMatch } from "@/lib/client/api";
import { getFamilyChart } from "@/lib/firebase/family-charts";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useAuth } from "@/providers/AuthProvider";

type MatchPayload = {
  overallScore: number;
  mangalDosha: boolean;
  verdict: string;
};

function ScoreRing({ score }: { score: number }) {
  const circumference = 239;
  const offset = circumference - (score / 36) * circumference;

  return (
    <div className="relative mx-auto my-3 h-[92px] w-[92px]">
      <svg width="92" height="92" viewBox="0 0 92 92" className="block">
        <circle
          cx="46"
          cy="46"
          r="38"
          fill="none"
          stroke="var(--border)"
          strokeWidth="6"
        />
        <circle
          cx="46"
          cy="46"
          r="38"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 46 46)"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[22px] font-semibold text-gold">{score}</span>
        <span className="text-[9px] text-faint">of 36 guna</span>
      </div>
    </div>
  );
}

export default function MatchResultPage() {
  const { user } = useAuth();
  const { profile } = useUserProfile();
  const [result, setResult] = useState<MatchPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (!user || !profile) return;

    const chartBId = sessionStorage.getItem("jyotiai_match_b");
    if (!chartBId) {
      setLoading(false);
      return;
    }

    async function load() {
      setLoading(true);
      setError(undefined);

      try {
        const chartB = await getFamilyChart(user!.uid, chartBId!);
        if (!chartB) {
          setResult(null);
          return;
        }

        const payload = (await runMatch({
          chartA: {
            name: profile!.name,
            dateOfBirth: profile!.dateOfBirth,
            timeOfBirth: profile!.timeOfBirth,
            place: profile!.birthPlace,
          },
          chartB: {
            name: chartB.name,
            dateOfBirth: chartB.dateOfBirth,
            timeOfBirth: chartB.timeOfBirth,
            place: chartB.birthPlace,
          },
        })) as MatchPayload;

        setResult(payload);
      } catch (matchError) {
        setError(
          matchError instanceof Error
            ? matchError.message
            : "Compatibility check failed.",
        );
        setResult(null);
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [profile, user]);

  if (loading) {
    return (
      <AppShell>
        <p className="text-center text-sm text-muted">Calculating guna milan…</p>
      </AppShell>
    );
  }

  if (error) {
    return (
      <AppShell>
        <p className="text-sm text-danger">{error}</p>
        <Link href="/match" className="mt-4 inline-block text-gold">
          Try again
        </Link>
      </AppShell>
    );
  }

  if (!result) {
    return (
      <AppShell>
        <p className="text-sm text-muted">No match selected.</p>
        <Link href="/match" className="mt-4 inline-block text-gold">
          Go back
        </Link>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <h1 className="text-center text-[13px] font-semibold">
        {profile?.name} &amp; Proposal
      </h1>
      <ScoreRing score={result.overallScore} />
      <div className="mb-3.5 text-center">
        <Chip variant="success">
          Mangal Dosha — {result.mangalDosha ? "present" : "clear"}
        </Chip>
      </div>
      <Card className="mb-4 text-[11px] leading-relaxed">{result.verdict}</Card>
      <div className="mt-auto">
        <Link href="/consult/raghav">
          <Button fullWidth>Ask marriage agent</Button>
        </Link>
      </div>
    </AppShell>
  );
}
