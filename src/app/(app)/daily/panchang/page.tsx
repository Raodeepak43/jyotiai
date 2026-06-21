"use client";

import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/Card";

const ROWS = [
  ["Tithi", "Panchami"],
  ["Nakshatra", "Rohini"],
  ["Yoga", "Siddha"],
  ["Karana", "Bava"],
  ["Sunrise", "5:42 AM"],
  ["Rahu kaal", "4:30–6:00 PM"],
];

export default function PanchangPage() {
  return (
    <AppShell>
      <Link href="/daily" className="mb-2 text-xs text-muted">
        ← Daily
      </Link>
      <h1 className="mb-2.5 text-sm font-medium">Today&apos;s panchang</h1>
      {ROWS.map(([label, value]) => (
        <div
          key={label}
          className="flex justify-between border-b border-line py-1.5 text-[11px]"
        >
          <span className="text-muted">{label}</span>
          <span>{value}</span>
        </div>
      ))}
      <Card className="mt-3.5 border-gold p-3 text-[11px]">
        <p className="text-[9px] uppercase tracking-wide text-gold-dim">
          Best muhurat today
        </p>
        <p className="mt-1">10:40 AM – 12:10 PM</p>
      </Card>
    </AppShell>
  );
}
