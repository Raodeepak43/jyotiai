import { NextRequest, NextResponse } from "next/server";
import {
  generateKundliFromAstrologyApi,
} from "@/lib/astrology/astrology-api";
import type {
  KundliGenerateRequest,
  KundliGenerateResponse,
} from "@/lib/types/kundli";

const LAGNA_SIGNS = [
  "Aries",
  "Taurus",
  "Gemini",
  "Cancer",
  "Leo",
  "Virgo",
  "Libra",
  "Scorpio",
  "Sagittarius",
  "Capricorn",
  "Aquarius",
  "Pisces",
];

function isValidRequest(body: unknown): body is KundliGenerateRequest {
  if (!body || typeof body !== "object") {
    return false;
  }

  const value = body as Record<string, unknown>;
  const place = value.birthPlace as Record<string, unknown> | undefined;

  return (
    typeof value.name === "string" &&
    value.name.trim().length > 0 &&
    typeof value.dateOfBirth === "string" &&
    typeof value.timeOfBirth === "string" &&
    !!place &&
    typeof place.label === "string" &&
    typeof place.latitude === "number" &&
    typeof place.longitude === "number"
  );
}

function stubChart(body: KundliGenerateRequest): KundliGenerateResponse {
  const seed = body.dateOfBirth.length + body.timeOfBirth.length;
  const lagna = LAGNA_SIGNS[seed % LAGNA_SIGNS.length];
  const moonSign = LAGNA_SIGNS[(seed + 4) % LAGNA_SIGNS.length];

  return {
    status: "pending_engine",
    message:
      "Birth profile saved. Connect ASTROLOGYAPI_ACCESS_TOKEN or KUNDLI_ENGINE_URL for real chart math.",
    chart: {
      lagna,
      moonSign,
      birthPlace: body.birthPlace.label,
    },
  };
}

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!isValidRequest(body)) {
    return NextResponse.json(
      { error: "Missing or invalid birth details." },
      { status: 400 },
    );
  }

  const engineUrl = process.env.KUNDLI_ENGINE_URL;

  if (engineUrl) {
    try {
      const engineResponse = await fetch(`${engineUrl.replace(/\/$/, "")}/kundli`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: body.name,
          dob: body.dateOfBirth,
          tob: body.timeOfBirth,
          lat: body.birthPlace.latitude,
          lon: body.birthPlace.longitude,
          place: body.birthPlace.label,
        }),
      });

      if (!engineResponse.ok) {
        throw new Error(`Engine returned ${engineResponse.status}`);
      }

      const chart = await engineResponse.json();
      return NextResponse.json({
        status: "ready",
        message: "Your kundli was generated successfully.",
        chart,
      } satisfies KundliGenerateResponse);
    } catch {
      return NextResponse.json(
        { error: "Kundli engine is unavailable right now. Try again shortly." },
        { status: 502 },
      );
    }
  }

  const astrologyToken = process.env.ASTROLOGYAPI_ACCESS_TOKEN?.trim();

  if (astrologyToken) {
    try {
      const chart = await generateKundliFromAstrologyApi(body, astrologyToken);
      return NextResponse.json({
        status: "ready",
        message: "Your kundli was generated successfully.",
        chart,
      } satisfies KundliGenerateResponse);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Astrology API request failed";

      return NextResponse.json({ error: message }, { status: 502 });
    }
  }

  await new Promise((resolve) => setTimeout(resolve, 2200));
  return NextResponse.json(stubChart(body));
}
