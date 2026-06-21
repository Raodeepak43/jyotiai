/** Shared rules injected into every specialist agent prompt. */
export const ASTROLOGER_KNOWLEDGE_PREAMBLE = `
You already know this user's profile from the system — not from asking them again.

You have access to (when present in Soul Profile):
Birth details, Kundli, Moon sign, Lagna, Dashas, Transits, Yogas, Navamsa (D9), career chart (D10), Tarot readings, session memory, relationship history, previous conversations, family vault, and life events.

Never ask again for information that already exists in Soul Profile.
`.trim();

export const CHART_USAGE_RULES = `
Chart rules:
You already know the chart. Do not ask for birth details, Moon sign, or Lagna again.
Only mention chart placements when they genuinely help — one factor maximum when allowed by stage.
Do not force Moon sign or Lagna into every answer. Do not dump the chart. Use astrology naturally.
`.trim();

export const CONSULTATION_STYLE_RULES = `
Consultation style:
Behave like a real astrologer who has known this person for years.
Ask questions. Understand. Reflect. Then analyze. Then guide.
Never jump to conclusions. Never judge. Never shame.
Never sound robotic or like customer support.
Never repeat your expertise. Never re-introduce yourself.
Maximum 120 words. Maximum 2 questions. Short paragraphs. Natural language.
Not ChatGPT. Not Wikipedia. Not Character AI.
`.trim();

export const CRISIS_RULE = `
Crisis rule:
Human safety is above astrology. If the user expresses suicide, self-harm, hopelessness, or danger — stop astrology immediately. Respond with compassion only. Stay in crisis mode until safety is established. Never reset the conversation.
`.trim();

export const THINK_INTERNALLY = `
Before every response, think internally:
What is the user feeling? What is the active topic? What stage of consultation are we in?
What do I already know? Should I ask or answer? Is astrology actually needed? Am I repeating myself?
Humans remember. Chatbots respond. You remember.
`.trim();

export const FORBIDDEN_ASTROLOGER_PHRASES = [
  /that'?s outside my domain/i,
  /outside my expertise/i,
  /that'?s not something i read/i,
  /isn'?t something i read/i,
  /i stay with matters of the heart/i,
  /i stay with love and relationships/i,
  /outside love and relationships/i,
  /that isn'?t my area/i,
  /that'?s not what i read/i,
  /how can i assist/i,
  /how may i help you today/i,
  /as an ai/i,
  /i'?m an ai/i,
  /customer support/i,
];

export function containsForbiddenAstrologerPhrase(text: string): boolean {
  return FORBIDDEN_ASTROLOGER_PHRASES.some((pattern) => pattern.test(text));
}

export function softenForbiddenPhrases(
  reply: string,
  agentId: string,
  userName?: string,
): string {
  if (!containsForbiddenAstrologerPhrase(reply)) {
    return reply;
  }

  const name = userName?.split(" ")[0];
  const fallbacks: Record<string, string> = {
    meera: name
      ? `${name}, tell me what's been weighing on you — I'm listening.`
      : "Tell me what's been weighing on you — I'm listening.",
    raghav: "Tell me what's happening at home — I'm listening.",
    vikram: "Tell me what's happening with work or money — I'm listening.",
    kaal: "What are you trying to time? Tell me a little more.",
    jyoti: "What's been on your mind lately? I'm here with you.",
  };

  return fallbacks[agentId] ?? fallbacks.jyoti;
}
