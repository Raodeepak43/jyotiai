import { NextRequest, NextResponse } from "next/server";
import { buildPlaceSearchVariants } from "@/lib/places/query-variants";
import type { PlaceSuggestion } from "@/lib/types/onboarding";

type NominatimResult = {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
};

type GoogleGeocodeResult = {
  place_id: string;
  formatted_address: string;
  geometry: { location: { lat: number; lng: number } };
};

type GoogleGeocodeResponse = {
  status: string;
  results?: GoogleGeocodeResult[];
  error_message?: string;
};

type GoogleTextSearchResult = {
  place_id: string;
  formatted_address?: string;
  name?: string;
  geometry?: { location: { lat: number; lng: number } };
};

type GoogleTextSearchResponse = {
  status: string;
  results?: GoogleTextSearchResult[];
  error_message?: string;
};

type GoogleAutocompletePrediction = {
  place_id: string;
  description: string;
};

type GoogleAutocompleteResponse = {
  status: string;
  predictions?: GoogleAutocompletePrediction[];
  error_message?: string;
};

type GooglePlaceDetailsResponse = {
  status: string;
  result?: {
    formatted_address?: string;
    geometry?: { location: { lat: number; lng: number } };
  };
  error_message?: string;
};

const EXTERNAL_FETCH = { cache: "no-store" as const };

function getGoogleMapsApiKey(): string | undefined {
  return process.env.GOOGLE_MAPS_API_KEY?.trim();
}

function dedupeSuggestions(items: PlaceSuggestion[]): PlaceSuggestion[] {
  const seen = new Set<string>();
  const unique: PlaceSuggestion[] = [];

  for (const item of items) {
    const key = `${item.label.toLowerCase()}|${item.latitude}|${item.longitude}`;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    unique.push(item);
  }

  return unique.slice(0, 6);
}

function mapGeocodeResults(results: GoogleGeocodeResult[]): PlaceSuggestion[] {
  return results.slice(0, 6).map((result) => ({
    id: result.place_id,
    label: result.formatted_address,
    latitude: result.geometry.location.lat,
    longitude: result.geometry.location.lng,
  }));
}

async function googleGeocode(
  query: string,
  apiKey: string,
): Promise<PlaceSuggestion[]> {
  const geocodeUrl = new URL(
    "https://maps.googleapis.com/maps/api/geocode/json",
  );
  geocodeUrl.searchParams.set("address", query);
  geocodeUrl.searchParams.set("region", "in");
  geocodeUrl.searchParams.set("key", apiKey);

  const response = await fetch(geocodeUrl, EXTERNAL_FETCH);
  if (!response.ok) {
    return [];
  }

  const data = (await response.json()) as GoogleGeocodeResponse;
  if (data.status !== "OK" || !data.results?.length) {
    if (data.status !== "ZERO_RESULTS") {
      console.warn("[places] Geocoding:", data.status, data.error_message ?? query);
    }
    return [];
  }

  return mapGeocodeResults(data.results);
}

async function googleTextSearch(
  query: string,
  apiKey: string,
): Promise<PlaceSuggestion[]> {
  const textSearchUrl = new URL(
    "https://maps.googleapis.com/maps/api/place/textsearch/json",
  );
  textSearchUrl.searchParams.set("query", query);
  textSearchUrl.searchParams.set("region", "in");
  textSearchUrl.searchParams.set("key", apiKey);

  const response = await fetch(textSearchUrl, EXTERNAL_FETCH);
  if (!response.ok) {
    return [];
  }

  const data = (await response.json()) as GoogleTextSearchResponse;
  if (data.status !== "OK" || !data.results?.length) {
    if (data.status !== "ZERO_RESULTS") {
      console.warn("[places] Text search:", data.status, data.error_message ?? query);
    }
    return [];
  }

  return data.results
    .filter((result) => result.geometry?.location)
    .slice(0, 6)
    .map((result) => ({
      id: result.place_id,
      label: result.formatted_address?.trim() || result.name?.trim() || query,
      latitude: result.geometry!.location.lat,
      longitude: result.geometry!.location.lng,
    }));
}

async function googleAutocomplete(
  query: string,
  apiKey: string,
): Promise<PlaceSuggestion[]> {
  const autocompleteUrl = new URL(
    "https://maps.googleapis.com/maps/api/place/autocomplete/json",
  );
  autocompleteUrl.searchParams.set("input", query);
  autocompleteUrl.searchParams.set("components", "country:in");
  autocompleteUrl.searchParams.set("key", apiKey);

  const autocompleteResponse = await fetch(autocompleteUrl, EXTERNAL_FETCH);
  if (!autocompleteResponse.ok) {
    return [];
  }

  const autocompleteData =
    (await autocompleteResponse.json()) as GoogleAutocompleteResponse;

  if (
    autocompleteData.status !== "OK" ||
    !autocompleteData.predictions?.length
  ) {
    if (autocompleteData.status !== "ZERO_RESULTS") {
      console.warn(
        "[places] Autocomplete:",
        autocompleteData.status,
        autocompleteData.error_message ?? query,
      );
    }
    return [];
  }

  const predictions = autocompleteData.predictions.slice(0, 6);
  const suggestions = await Promise.all(
    predictions.map(async (prediction) => {
      const detailsUrl = new URL(
        "https://maps.googleapis.com/maps/api/place/details/json",
      );
      detailsUrl.searchParams.set("place_id", prediction.place_id);
      detailsUrl.searchParams.set("fields", "formatted_address,geometry");
      detailsUrl.searchParams.set("key", apiKey);

      const detailsResponse = await fetch(detailsUrl, EXTERNAL_FETCH);
      if (!detailsResponse.ok) {
        return null;
      }

      const detailsData =
        (await detailsResponse.json()) as GooglePlaceDetailsResponse;

      const location = detailsData.result?.geometry?.location;
      if (detailsData.status !== "OK" || !location) {
        return null;
      }

      return {
        id: prediction.place_id,
        label:
          detailsData.result?.formatted_address?.trim() ||
          prediction.description,
        latitude: location.lat,
        longitude: location.lng,
      } satisfies PlaceSuggestion;
    }),
  );

  return suggestions.filter(
    (item): item is PlaceSuggestion => item !== null,
  );
}

async function searchGooglePlaces(
  query: string,
  apiKey: string,
): Promise<PlaceSuggestion[]> {
  const variants = buildPlaceSearchVariants(query);
  const collected: PlaceSuggestion[] = [];

  for (const variant of variants) {
    const geocoded = await googleGeocode(variant, apiKey);
    collected.push(...geocoded);
    if (collected.length >= 6) {
      return dedupeSuggestions(collected);
    }
  }

  for (const variant of variants) {
    const textResults = await googleTextSearch(variant, apiKey);
    collected.push(...textResults);
    if (collected.length >= 6) {
      return dedupeSuggestions(collected);
    }
  }

  const autocompleteResults = await googleAutocomplete(query, apiKey);
  collected.push(...autocompleteResults);

  return dedupeSuggestions(collected);
}

async function searchNominatimPlaces(query: string): Promise<PlaceSuggestion[]> {
  const variants = buildPlaceSearchVariants(query);
  const collected: PlaceSuggestion[] = [];

  for (const variant of variants) {
    const url = new URL("https://nominatim.openstreetmap.org/search");
    url.searchParams.set("q", variant);
    url.searchParams.set("format", "json");
    url.searchParams.set("addressdetails", "1");
    url.searchParams.set("countrycodes", "in");
    url.searchParams.set("limit", "6");

    const response = await fetch(url, {
      ...EXTERNAL_FETCH,
      headers: {
        "User-Agent": "JyotiAI/1.0 (onboarding place search)",
      },
    });

    if (!response.ok) {
      continue;
    }

    const results = (await response.json()) as NominatimResult[];
    collected.push(
      ...results.map((result) => ({
        id: String(result.place_id),
        label: result.display_name,
        latitude: Number(result.lat),
        longitude: Number(result.lon),
      })),
    );

    if (collected.length >= 6) {
      break;
    }
  }

  return dedupeSuggestions(collected);
}

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim();

  if (!query || query.length < 2) {
    return NextResponse.json([]);
  }

  const googleApiKey = getGoogleMapsApiKey();

  try {
    if (googleApiKey) {
      const googleSuggestions = await searchGooglePlaces(query, googleApiKey);
      if (googleSuggestions.length > 0) {
        return NextResponse.json(googleSuggestions);
      }
    }

    const nominatimSuggestions = await searchNominatimPlaces(query);
    return NextResponse.json(nominatimSuggestions);
  } catch (error) {
    console.error("[places] Search failed:", error);
    return NextResponse.json(
      { error: "Unable to search places right now." },
      { status: 502 },
    );
  }
}
