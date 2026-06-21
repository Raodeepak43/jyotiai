import type { BirthPlace, PlaceSuggestion } from "@/lib/types/onboarding";

function toBirthPlace(suggestion: PlaceSuggestion): BirthPlace | null {
  const latitude = Number(suggestion.latitude);
  const longitude = Number(suggestion.longitude);

  if (
    !suggestion.label?.trim() ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude)
  ) {
    return null;
  }

  return {
    label: suggestion.label.trim(),
    latitude,
    longitude,
  };
}

export function isValidBirthPlace(
  place: BirthPlace | null | undefined,
): place is BirthPlace {
  if (!place) return false;
  return (
    place.label.trim().length >= 2 &&
    Number.isFinite(place.latitude) &&
    Number.isFinite(place.longitude) &&
    place.latitude >= -90 &&
    place.latitude <= 90 &&
    place.longitude >= -180 &&
    place.longitude <= 180
  );
}

function normalizePlaceText(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function pickBestSuggestion(
  query: string,
  suggestions: PlaceSuggestion[],
): BirthPlace | null {
  const valid = suggestions
    .map((item) => toBirthPlace(item))
    .filter((item): item is BirthPlace => item !== null);

  if (!valid.length) {
    return null;
  }

  const normalizedQuery = normalizePlaceText(query);

  const exact = valid.find(
    (item) => normalizePlaceText(item.label) === normalizedQuery,
  );
  if (exact) {
    return exact;
  }

  const containsQuery = valid.find((item) =>
    normalizePlaceText(item.label).includes(normalizedQuery),
  );
  if (containsQuery) {
    return containsQuery;
  }

  const queryInLabel = valid.find((item) =>
    normalizedQuery.includes(normalizePlaceText(item.label)),
  );
  if (queryInLabel) {
    return queryInLabel;
  }

  const startsWith = valid.find((item) =>
    normalizePlaceText(item.label).startsWith(normalizedQuery),
  );
  if (startsWith) {
    return startsWith;
  }

  return valid[0];
}

async function fetchPlaceSuggestions(query: string): Promise<PlaceSuggestion[]> {
  const response = await fetch(`/api/places?q=${encodeURIComponent(query)}`);
  if (!response.ok) {
    return [];
  }

  const data: unknown = await response.json();
  if (!Array.isArray(data)) {
    return [];
  }

  return data as PlaceSuggestion[];
}

/** Resolve a typed place string to coordinates via the places API. */
export async function resolveBirthPlaceFromQuery(
  query: string,
): Promise<BirthPlace | null> {
  const trimmed = query.trim();
  if (trimmed.length < 2) {
    return null;
  }

  const suggestions = await fetchPlaceSuggestions(trimmed);
  return pickBestSuggestion(trimmed, suggestions);
}
