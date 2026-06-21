import { NextRequest, NextResponse } from "next/server";
import type { BirthDetails } from "@/lib/types/onboarding";
import type { MatchAspect, MatchResult } from "@/lib/types/app";

type MatchRequest = {
  chartA: BirthDetails;
  chartB: BirthDetails;
  chartAId?: string;
  chartBId?: string;
};

const ASPECT_LABELS = [
  "Varna",
  "Vashya",
  "Tara",
  "Yoni",
  "Graha Maitri",
  "Gana",
  "Bhakoot",
  "Nadi",
];

function isBirthDetails(value: unknown): value is BirthDetails {
  if (!value || typeof value !== "object") {
    return false;
  }

  const details = value as BirthDetails;
  const place = details.place;

  return (
    typeof details.name === "string" &&
    typeof details.dateOfBirth === "string" &&
    typeof details.timeOfBirth === "string" &&
    !!place &&
    typeof place.label === "string" &&
    typeof place.latitude === "number" &&
    typeof place.longitude === "number"
  );
}

function isMatchRequest(body: unknown): body is MatchRequest {
  if (!body || typeof body !== "object") {
    return false;
  }

  const value = body as MatchRequest;
  return isBirthDetails(value.chartA) && isBirthDetails(value.chartB);
}

function seedFromCharts(chartA: BirthDetails, chartB: BirthDetails): number {
  const raw = `${chartA.dateOfBirth}${chartA.timeOfBirth}${chartB.dateOfBirth}${chartB.timeOfBirth}`;
  return raw.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
}

function buildStubMatch(body: MatchRequest): MatchResult {
  const seed = seedFromCharts(body.chartA, body.chartB);
  const overallScore = 22 + (seed % 13);
  const mangalDosha = seed % 3 === 0;

  const aspects: MatchAspect[] = ASPECT_LABELS.map((label, index) => {
    const score = 1 + ((seed + index * 7) % 4);
    return {
      label,
      score,
      summary: `${label} alignment is ${score >= 3 ? "favorable" : "mixed"} for this pair.`,
    };
  });

  const verdict = mangalDosha
    ? `Guna milan shows ${overallScore}/36 with Mangal dosha present. Consult a pandit for remedies before finalizing — emotional compatibility needs conscious effort.`
    : `Guna milan shows ${overallScore}/36 with no Mangal dosha conflict. This is a workable match; family values and communication will matter most long-term.`;

  return {
    id: `match-${Date.now()}`,
    chartAId: body.chartAId ?? "chart-a",
    chartBId: body.chartBId ?? "chart-b",
    overallScore,
    mangalDosha,
    verdict,
    aspects,
    createdAt: new Date(),
  };
}

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!isMatchRequest(body)) {
    return NextResponse.json(
      { error: "Missing or invalid chartA/chartB birth details." },
      { status: 400 },
    );
  }

  return NextResponse.json(buildStubMatch(body));
}
