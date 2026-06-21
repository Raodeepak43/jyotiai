"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getAgentOrDefault } from "@/lib/agents";
import { routeQuestionToAgent } from "@/lib/concierge/routeAgent";

function ConciergeContent() {
  const router = useRouter();
  const params = useSearchParams();
  const [question, setQuestion] = useState(params.get("q") ?? "");
  const [routing, setRouting] = useState(false);
  const [targetAgent, setTargetAgent] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!question.trim()) return;

    setRouting(true);
    const agentId = routeQuestionToAgent(question);
    setTargetAgent(agentId);

    window.setTimeout(() => {
      router.push(
        `/consult/${agentId}?q=${encodeURIComponent(question.trim())}`,
      );
    }, 1500);
  }

  const agent = targetAgent ? getAgentOrDefault(targetAgent) : null;

  return (
    <AppShell>
      {!routing ? (
        <>
          <h1 className="mb-2 text-[13px] font-semibold">Ask Jyoti</h1>
          <p className="mb-4 text-[11px] text-muted">
            Describe your question — Jyoti will route you to the right specialist.
          </p>
          <form onSubmit={handleSubmit} className="flex flex-1 flex-col">
            <Card className="p-3">
              <textarea
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="Just ask Jyoti…"
                className="min-h-28 w-full resize-none bg-transparent text-xs outline-none"
              />
            </Card>
            <div className="mt-auto pt-6">
              <Button type="submit" fullWidth disabled={!question.trim()}>
                Find my specialist
              </Button>
            </div>
          </form>
        </>
      ) : (
        <div className="flex flex-1 flex-col">
          <p className="mb-2 text-[11px] text-muted">You asked</p>
          <Card className="mb-auto p-3 text-xs">{question}</Card>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="anim relative mb-3.5 h-[30px] w-[30px] animate-[spin-slow_1.3s_linear_infinite] rounded-pill bg-[conic-gradient(var(--accent),transparent_70%)]">
              <div className="absolute inset-[3px] rounded-pill bg-ink" />
            </div>
            {agent && (
              <>
                <p className="text-xs">
                  Routing to <strong className="text-gold">{agent.name}</strong>
                </p>
                <p className="mt-1 text-[10px] text-muted">{agent.specialty}</p>
              </>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}

export default function ConciergePage() {
  return (
    <Suspense>
      <ConciergeContent />
    </Suspense>
  );
}
