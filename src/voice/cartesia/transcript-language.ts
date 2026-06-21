const DEVANAGARI = /[\u0900-\u097F]/;
const GURMUKHI = /[\u0A00-\u0A7F]/;

/** Pick Cartesia language code from transcript script + user preference. */
export function resolveCartesiaLanguage(
  transcript: string,
  preferredLanguage?: string,
): string {
  if (DEVANAGARI.test(transcript)) {
    return "hi";
  }

  if (GURMUKHI.test(transcript)) {
    return "hi";
  }

  if (preferredLanguage === "hi" || preferredLanguage === "pa") {
    // Roman Hinglish reads more naturally with the Hinglish voice + English code.
    return "en";
  }

  return "en";
}

export function transcriptUsesDevanagari(transcript: string): boolean {
  return DEVANAGARI.test(transcript);
}
