import type { KundliGenerateRequest } from "@/lib/types/kundli";

const ASTROLOGY_API_BASE = "https://json.astrologyapi.com/v1";

type AstroDetailsResponse = {
  ascendant?: string;
  sign?: string;
  Naksahtra?: string;
  SignLord?: string;
  NaksahtraLord?: string;
};

type PlanetRow = {
  name?: string;
  sign?: string;
};

type MajorDashaRow = {
  planet?: string;
  start?: string;
  end?: string;
};

export type AstrologyApiChart = {
  lagna: string;
  moonSign: string;
  birthPlace: string;
  sunSign?: string;
  nakshatra?: string;
  currentDasha?: string;
  dashas?: string[];
};

type ParsedBirth = {
  day: number;
  month: number;
  year: number;
  hour: number;
  min: number;
  lat: number;
  lon: number;
  tzone: number;
};

function parseBirthRequest(body: KundliGenerateRequest): ParsedBirth {
  const [year, month, day] = body.dateOfBirth.split("-").map(Number);
  const [hour, min] = body.timeOfBirth.split(":").map(Number);

  if (!year || !month || !day || Number.isNaN(hour) || Number.isNaN(min)) {
    throw new Error("Invalid birth date or time.");
  }

  return {
    day,
    month,
    year,
    hour,
    min,
    lat: body.birthPlace.latitude,
    lon: body.birthPlace.longitude,
    tzone: inferTimezoneOffset(body.birthPlace.latitude, body.birthPlace.longitude),
  };
}

/** Rough offset for Indian births; fallback from longitude. */
export function inferTimezoneOffset(lat: number, lon: number): number {
  if (lat >= 6 && lat <= 37 && lon >= 68 && lon <= 98) {
    return 5.5;
  }

  return Math.round((lon / 15) * 2) / 2;
}

async function postAstrologyApi<T>(
  endpoint: string,
  body: ParsedBirth,
  accessToken: string,
): Promise<T> {
  const response = await fetch(`${ASTROLOGY_API_BASE}/${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-astrologyapi-key": accessToken,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `AstrologyAPI ${endpoint} failed (${response.status})${detail ? `: ${detail.slice(0, 120)}` : ""}`,
    );
  }

  return (await response.json()) as T;
}

function titleCaseSign(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return trimmed;
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
}

function findCurrentDasha(rows: MajorDashaRow[]): string | undefined {
  const now = Date.now();

  for (const row of rows) {
    if (!row.planet || !row.start || !row.end) continue;

    const start = parseDashaDate(row.start);
    const end = parseDashaDate(row.end);
    if (start && end && now >= start.getTime() && now <= end.getTime()) {
      return titleCaseSign(row.planet);
    }
  }

  return rows[0]?.planet ? titleCaseSign(rows[0].planet) : undefined;
}

function parseDashaDate(value: string): Date | undefined {
  const match = value.match(/^(\d{1,2})-(\d{1,2})-(\d{4})/);
  if (!match) return undefined;

  const day = Number(match[1]);
  const month = Number(match[2]) - 1;
  const year = Number(match[3]);
  return new Date(year, month, day);
}

export async function generateKundliFromAstrologyApi(
  body: KundliGenerateRequest,
  accessToken: string,
): Promise<AstrologyApiChart> {
  const birth = parseBirthRequest(body);

  const [astroDetails, planets, dashaRows] = await Promise.all([
    postAstrologyApi<AstroDetailsResponse>("astro_details", birth, accessToken),
    postAstrologyApi<PlanetRow[]>("planets", birth, accessToken).catch(() => []),
    postAstrologyApi<MajorDashaRow[]>("major_vdasha", birth, accessToken).catch(
      () => [],
    ),
  ]);

  const sun = planets.find((planet) => planet.name?.toLowerCase() === "sun");
  const moon = planets.find((planet) => planet.name?.toLowerCase() === "moon");
  const dashas = dashaRows
    .slice(0, 5)
    .map((row) => row.planet)
    .filter(Boolean)
    .map((planet) => titleCaseSign(planet as string));

  const lagna = astroDetails.ascendant ?? "Unknown";
  const moonSign = moon?.sign ?? astroDetails.sign ?? "Unknown";

  return {
    lagna: titleCaseSign(lagna),
    moonSign: titleCaseSign(moonSign),
    birthPlace: body.birthPlace.label,
    sunSign: sun?.sign ? titleCaseSign(sun.sign) : undefined,
    nakshatra: astroDetails.Naksahtra,
    currentDasha: findCurrentDasha(dashaRows),
    dashas: dashas.length ? dashas : undefined,
  };
}

export function isAstrologyApiConfigured(): boolean {
  return Boolean(process.env.ASTROLOGYAPI_ACCESS_TOKEN?.trim());
}
