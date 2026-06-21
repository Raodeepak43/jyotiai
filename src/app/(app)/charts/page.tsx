"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { listFamilyCharts } from "@/lib/firebase/family-charts";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useAuth } from "@/providers/AuthProvider";
import type { FamilyChart, UserProfile } from "@/lib/types/app";

function SelfChartRow({ profile }: { profile: UserProfile }) {
  return (
    <Link
      href="/charts/self"
      className="flex items-center justify-between border-b border-line py-3 text-xs"
    >
      <span className="flex items-center gap-2.5">
        <Avatar label={profile.name} />
        <span>
          {profile.name} <span className="text-muted">(you)</span>
          <span className="mt-0.5 block text-[10px] text-muted">
            {profile.dateOfBirth}
          </span>
        </span>
      </span>
      <span className="text-faint">›</span>
    </Link>
  );
}

export default function ChartsPage() {
  const { user } = useAuth();
  const { profile } = useUserProfile();
  const [charts, setCharts] = useState<FamilyChart[]>([]);

  useEffect(() => {
    if (!user) return;
    void listFamilyCharts(user.uid).then(setCharts);
  }, [user]);

  return (
    <AppShell>
      <h1 className="mb-3 text-[13px] font-semibold">Your charts</h1>
      <div className="flex-1">
        {profile && <SelfChartRow profile={profile} />}
        {charts.map((chart) => (
          <Link
            key={chart.id}
            href={`/charts/${chart.id}`}
            className="flex items-center justify-between border-b border-line py-3 text-xs"
          >
            <span className="flex items-center gap-2.5">
              <Avatar label={chart.name} />
              <span>
                {chart.name}{" "}
                {chart.relation && (
                  <span className="text-muted">({chart.relation})</span>
                )}
                <span className="mt-0.5 block text-[10px] text-muted">
                  {chart.dateOfBirth}
                </span>
              </span>
            </span>
            <span className="text-faint">›</span>
          </Link>
        ))}
      </div>
      <Link href="/charts/add">
        <Card className="border-dashed px-4 py-3 text-center text-xs text-muted">
          + Add chart
        </Card>
      </Link>
    </AppShell>
  );
}
