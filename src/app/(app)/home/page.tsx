"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { AgentCard } from "@/components/home/AgentCard";
import { ConciergeBar } from "@/components/home/ConciergeBar";
import { Chip } from "@/components/ui/Chip";
import { AGENT_LIST } from "@/lib/agents";
import { useUserProfile } from "@/hooks/useUserProfile";

const CATEGORIES = ["Love", "Marriage", "Career", "Timing"] as const;

export default function HomePage() {
  const { profile } = useUserProfile();
  const [category, setCategory] = useState<string>("Love");

  const agents = useMemo(() => {
    const map: Record<string, string[]> = {
      Love: ["meera"],
      Marriage: ["raghav"],
      Career: ["vikram"],
      Timing: ["kaal"],
    };
    const ids = map[category] ?? [];
    return AGENT_LIST.filter((a) => ids.includes(a.id));
  }, [category]);

  return (
    <AppShell>
      <div className="mb-3.5">
        <h1 className="text-[15px] font-semibold">
          Namaste, {profile?.name?.split(" ")[0] ?? "seeker"}
        </h1>
      </div>

      <Link href="/concierge">
        <ConciergeBar />
      </Link>

      <div className="mb-3.5 flex gap-[7px] overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => (
          <button key={cat} type="button" onClick={() => setCategory(cat)}>
            <Chip variant={category === cat ? "gold" : "outline"}>{cat}</Chip>
          </button>
        ))}
      </div>

      <div className="grid flex-1 grid-cols-2 gap-[9px] content-start">
        {agents.map((agent) => (
          <Link key={agent.id} href={`/consult/${agent.id}`}>
            <AgentCard
              initials={agent.initials}
              name={agent.name}
              specialty={agent.specialty.split(" ")[0]}
            />
          </Link>
        ))}
      </div>
    </AppShell>
  );
}
