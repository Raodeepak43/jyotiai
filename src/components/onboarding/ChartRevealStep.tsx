"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { KundliDiamondChart } from "@/components/ui/KundliDiamondChart";
import type { BirthDetails } from "@/lib/types/onboarding";
import type { KundliGenerateResponse } from "@/lib/types/kundli";

type ChartRevealStepProps = {
  details: BirthDetails;
  result: KundliGenerateResponse;
};

export function ChartRevealStep({ details, result }: ChartRevealStepProps) {
  const router = useRouter();

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-ink px-4 py-[15px]">
      <h1 className="text-center text-[13px] font-semibold text-cream">
        Your kundli
      </h1>

      <Card className="mt-3.5 flex flex-col items-center p-4">
        <KundliDiamondChart size={150} />
        <p className="mt-2 text-[10px] text-muted">Lagna · {result.chart.lagna}</p>
      </Card>

      <div className="mt-3.5 flex flex-wrap justify-center gap-1.5">
        <Chip variant="outline">Rashi · {result.chart.moonSign}</Chip>
        {result.chart.nakshatra ? (
          <Chip variant="outline">Nakshatra · {result.chart.nakshatra}</Chip>
        ) : null}
      </div>

      <p className="mt-2 text-center text-[10px] text-muted">
        {details.name} · {details.place.label}
      </p>

      <div className="mt-auto pt-8">
        <Button fullWidth onClick={() => router.push("/home")}>
          Ask your first question →
        </Button>
      </div>
    </div>
  );
}
