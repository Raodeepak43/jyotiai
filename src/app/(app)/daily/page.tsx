"use client";

import Link from "next/link";
import { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { useUserProfile } from "@/hooks/useUserProfile";

const FEED_TABS = ["Hourly", "Daily", "Weekly", "Monthly"] as const;

const FEED_ITEMS = [
  {
    time: "NOW — 2 PM",
    highlight: true,
    text: "Moon moves into your 5th house. Good window for a creative or personal conversation.",
  },
  {
    time: "4 PM",
    text: "Rahu kaal begins — hold off on signing anything.",
    muted: true,
  },
  {
    time: "6 PM",
    text: "Calmer evening energy returns.",
    muted: true,
  },
];

export default function DailyPage() {
  const { profile } = useUserProfile();
  const moon = profile?.chartSummary?.moonSign ?? "Taurus";
  const [tab, setTab] = useState<(typeof FEED_TABS)[number]>("Hourly");

  return (
    <AppShell>
      <h1 className="mb-3.5 text-[15px] font-semibold">Destiny feed</h1>

      <div className="mb-3.5 flex gap-1.5 overflow-x-auto pb-1">
        {FEED_TABS.map((item) => (
          <button key={item} type="button" onClick={() => setTab(item)}>
            <Chip variant={tab === item ? "gold" : "outline"}>{item}</Chip>
          </button>
        ))}
      </div>

      {tab === "Hourly" ? (
        <div className="mb-4 space-y-2">
          {FEED_ITEMS.map((item) => (
            <Card
              key={item.time}
              className={[
                "p-3 text-[11px] leading-relaxed",
                item.highlight ? "border-l-2 border-l-gold" : "",
                item.muted ? "text-muted" : "",
              ].join(" ")}
            >
              <p className="mb-1 text-[9px] text-faint">{item.time}</p>
              {item.text}
            </Card>
          ))}
        </div>
      ) : (
        <Card className="mb-4 p-3 text-xs leading-relaxed">
          A grounded {tab.toLowerCase()} outlook for your {moon} moon — good for
          finishing pending work rather than starting new conversations.
        </Card>
      )}

      <div className="mt-auto space-y-2">
        <Link href="/daily/horoscope">
          <Button variant="secondary" fullWidth>
            Read full horoscope
          </Button>
        </Link>
        <Link href="/daily/panchang">
          <Button variant="secondary" fullWidth>
            Today&apos;s panchang
          </Button>
        </Link>
        <Link href="/consult/kaal">
          <Button fullWidth>Ask Kaal about today</Button>
        </Link>
      </div>
    </AppShell>
  );
}
