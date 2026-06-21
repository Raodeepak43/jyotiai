/** Build search variants for Indian birth places (city, district, state). */
export function buildPlaceSearchVariants(query: string): string[] {
  const trimmed = query.trim().replace(/\s+/g, " ");
  if (trimmed.length < 2) {
    return [];
  }

  const variants = new Set<string>([trimmed]);

  if (!/\bindia\b/i.test(trimmed)) {
    variants.add(`${trimmed}, India`);
  }

  if (!/,/.test(trimmed)) {
    variants.add(`${trimmed}, India`);
  }

  return [...variants];
}
