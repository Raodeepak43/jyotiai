"use client";

import { useEffect } from "react";
import { KundliDiamondChart } from "@/components/ui/KundliDiamondChart";

export function SplashStep({ onContinue }: { onContinue: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onContinue, 1600);
    return () => window.clearTimeout(timer);
  }, [onContinue]);

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col items-center justify-center bg-ink px-6 text-center">
      <KundliDiamondChart size={50} />
      <h1 className="mt-4 text-lg font-semibold tracking-[-0.3px] text-cream">
        JyotiAI
      </h1>
      <p className="mt-1.5 text-[10px] text-muted">Your AI astrology team</p>
    </div>
  );
}
