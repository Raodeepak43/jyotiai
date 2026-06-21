"use client";

import Link from "next/link";
import { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { useUserProfile } from "@/hooks/useUserProfile";

const TABS = ["Love", "Career", "Health", "Money"];
const COPY: Record<string, string> = {
  Love: "Conversations with a partner land softer than usual today. Listen more than you speak.",
  Career: "Pending tasks benefit from focus. Avoid starting major new commitments until mid-week.",
  Health: "Energy is steady. Light movement and hydration support the day. See a doctor for medical concerns.",
  Money: "General guidance only — not financial advice. Small expenses are fine; defer large commitments.",
};

export default function HoroscopeDetailPage() {
  const { profile } = useUserProfile();
  const [tab, setTab] = useState("Love");
  const moon = profile?.chartSummary?.moonSign ?? "Taurus";

  return (
    <AppShell showNav={false}>
      <Link href="/daily" className="mb-2 text-xs text-muted">
        ← Destiny
      </Link>
      <h1 className="mb-2.5 text-[13px] font-semibold">{moon} — today</h1>
      <div className="mb-3 flex flex-wrap gap-1.5">
        {TABS.map((item) => (
          <button key={item} type="button" onClick={() => setTab(item)}>
            <Chip variant={tab === item ? "gold" : "outline"}>{item}</Chip>
          </button>
        ))}
      </div>
      <Card className="text-[11px] leading-relaxed">{COPY[tab]}</Card>
    </AppShell>
  );
}
