import type { ActiveTopic } from "@/lib/orchestration/types";

type KnowledgeSnippet = {
  source: string;
  text: string;
};

const SNIPPETS: Partial<Record<ActiveTopic, KnowledgeSnippet[]>> = {
  MARRIAGE: [
    {
      source: "BPHS",
      text: "7th lord and Venus condition marriage tone — delay or support, never fixed dates.",
    },
    {
      source: "Navamsa",
      text: "Navamsa refines marriage promise; compare D1 and D9 before strong claims.",
    },
  ],
  CAREER: [
    {
      source: "BPHS",
      text: "10th house and its lord show public life; dasha activates periods, not guarantees.",
    },
  ],
  TIMING: [
    {
      source: "Jaimini",
      text: "Chara dasha and transits colour windows — speak in seasons, not exact days.",
    },
    {
      source: "Panchang",
      text: "Tithi and nakshatra favour beginnings; still respect free will.",
    },
  ],
  FINANCE: [
    {
      source: "Lal Kitab",
      text: "Remedies are supportive habits; never promise sudden wealth.",
    },
  ],
  SPIRITUALITY: [
    {
      source: "BPHS",
      text: "9th house and Jupiter show dharma path — gentle, non-dogmatic guidance.",
    },
  ],
};

export function getSacredKnowledge(topic: ActiveTopic): string | undefined {
  const snippets = SNIPPETS[topic];
  if (!snippets?.length) {
    return undefined;
  }

  return snippets
    .map((snippet) => `[${snippet.source}] ${snippet.text}`)
    .join(" ");
}
