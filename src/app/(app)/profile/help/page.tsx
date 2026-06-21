"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { FAQ_ITEMS } from "@/lib/constants/content";

export default function HelpPage() {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return FAQ_ITEMS;
    return FAQ_ITEMS.filter(
      (item) =>
        item.q.toLowerCase().includes(normalized) ||
        item.a.toLowerCase().includes(normalized),
    );
  }, [query]);

  return (
    <AppShell showNav={false}>
      <Link href="/profile" className="mb-4 text-xs text-muted">
        ← Profile
      </Link>
      <h1 className="mb-3 text-base font-medium">Help</h1>

      <Input
        placeholder="Search for help…"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="mb-3"
      />

      {filtered.map((item) => (
        <button
          key={item.q}
          type="button"
          className="w-full border-b border-line py-3 text-left text-xs"
          onClick={() => setExpanded(expanded === item.q ? null : item.q)}
        >
          <span className="flex items-center justify-between gap-2">
            {item.q}
            <span className="text-muted">{expanded === item.q ? "−" : "›"}</span>
          </span>
          {expanded === item.q && (
            <Card className="mt-2 p-3 text-[11px] leading-relaxed text-muted">
              {item.a}
            </Card>
          )}
        </button>
      ))}
    </AppShell>
  );
}
