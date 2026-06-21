"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { Chip } from "@/components/ui/Chip";
import { getFamilyChart } from "@/lib/firebase/family-charts";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useAuth } from "@/providers/AuthProvider";
import type { FamilyChart } from "@/lib/types/app";

const TABS = ["Planets", "Dasha", "Yogas"];
const PLANETS = [
  ["Sun", "Aries · House 1"],
  ["Moon", "Taurus · House 2"],
  ["Mars", "Gemini · House 3"],
  ["Mercury", "Cancer · House 4"],
  ["Jupiter", "Leo · House 5"],
  ["Venus", "Libra · House 7"],
  ["Saturn", "Capricorn · House 10"],
];

export default function ChartDetailPage() {
  const params = useParams<{ chartId: string }>();
  const { user } = useAuth();
  const { profile } = useUserProfile();
  const [tab, setTab] = useState("Planets");
  const [chart, setChart] = useState<FamilyChart | null>(null);

  useEffect(() => {
    if (!user) return;
    if (params.chartId === "self") {
      if (profile) {
        setChart({
          id: "self",
          label: "You",
          name: profile.name,
          dateOfBirth: profile.dateOfBirth,
          timeOfBirth: profile.timeOfBirth,
          birthPlace: profile.birthPlace,
          chartSummary: profile.chartSummary,
        });
      }
      return;
    }
    void getFamilyChart(user.uid, params.chartId).then(setChart);
  }, [params.chartId, profile, user]);

  return (
    <AppShell>
      <Link href="/charts" className="mb-2 text-xs text-muted">
        ← Charts
      </Link>
      <h1 className="mb-2.5 text-[13px] font-semibold">
        {chart?.name ?? "Chart"}&apos;s kundli
      </h1>
      <div className="mb-3 flex flex-wrap gap-1.5">
        {TABS.map((item) => (
          <button key={item} type="button" onClick={() => setTab(item)}>
            <Chip variant={tab === item ? "gold" : "outline"}>{item}</Chip>
          </button>
        ))}
      </div>
      {tab === "Planets" &&
        PLANETS.map(([planet, placement]) => (
          <div
            key={planet}
            className="flex items-center justify-between border-b border-line py-[11px] text-xs"
          >
            <span>{planet}</span>
            <span className="text-muted">{placement}</span>
          </div>
        ))}
      {tab !== "Planets" && (
        <p className="py-8 text-center text-xs text-muted">
          {tab} — Coming soon
        </p>
      )}
    </AppShell>
  );
}
