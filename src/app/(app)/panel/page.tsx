"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { sendPanelQuestion } from "@/lib/client/api";
import { buildChartContext } from "@/lib/ai/chart-context";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useAuth } from "@/providers/AuthProvider";
import type { PanelResponse } from "@/lib/types/app";

export default function PanelPage() {
  const { user } = useAuth();
  const { profile } = useUserProfile();
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PanelResponse | null>(null);
  const [error, setError] = useState<string>();

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!user) {
      setError("Please sign in again.");
      return;
    }

    setLoading(true);
    setError(undefined);

    try {
      const response = (await sendPanelQuestion(user, {
        question: question.trim(),
        chartContext: buildChartContext(profile ?? undefined),
        language: profile?.language ?? "en",
      })) as PanelResponse;
      setResult(response);
    } catch (panelError) {
      setError(
        panelError instanceof Error ? panelError.message : "Panel failed.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell showNav={false}>
      <Link href="/home" className="mb-3 text-xs text-muted">
        ← Back
      </Link>
      <h1 className="mb-2.5 text-[13px] font-semibold">The Panel</h1>

      {!result ? (
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col">
          <Card className="mb-3 p-3">
            <textarea
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="Should we go ahead with this rishta?"
              className="min-h-24 w-full resize-none bg-transparent text-xs outline-none"
              required
            />
          </Card>
          {error && <p className="text-xs text-danger">{error}</p>}
          <div className="mt-auto">
            <Button type="submit" fullWidth disabled={loading}>
              {loading ? "Convening panel…" : "Ask the panel"}
            </Button>
          </div>
        </form>
      ) : (
        <div className="flex flex-1 flex-col gap-2 overflow-y-auto">
          <Card className="mb-1 p-3 text-xs">&ldquo;{question}&rdquo;</Card>
          <div className="mb-2 flex gap-2">
            {result.agents.map((agent) => (
              <Avatar key={agent.name} label={agent.name.slice(0, 1)} />
            ))}
          </div>
          {result.agents.map((agent) => (
            <div
              key={agent.name}
              className="max-w-[95%] self-start rounded-[11px] border border-line bg-card px-[11px] py-2 text-[11px] leading-relaxed"
            >
              <b>{agent.name}:</b> {agent.opinion}
            </div>
          ))}
          {!result.agents.length && (
            <p className="text-xs text-muted">Panel agents did not return opinions.</p>
          )}
          <Card className="mt-auto border-accent-dim p-3">
            <p className="text-[9px] uppercase tracking-wide text-faint">
              Lead verdict · {result.confidence}% confidence
            </p>
            <p className="mt-1 text-xs leading-relaxed">
              {result.consensus || result.verdict}
            </p>
          </Card>
        </div>
      )}
    </AppShell>
  );
}
