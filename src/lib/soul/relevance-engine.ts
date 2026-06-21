import type { ActiveTopic, ConsultationStage } from "@/lib/orchestration/types";
import type { RelevantChartSlice } from "@/lib/soul/types";

const TOPIC_FACTOR_PRIORITY: Record<ActiveTopic, string[]> = {
  LOVE: ["moonSign", "venusHint", "seventhHouse"],
  BREAKUP: ["moonSign", "venusHint"],
  CHEATING: ["moonSign", "seventhHouse"],
  MARRIAGE: ["seventhHouse", "moonSign", "navamsaHint"],
  CHILDREN: ["fifthHouse", "jupiterHint"],
  CAREER: ["tenthHouse", "saturnHint", "sunHint"],
  BUSINESS: ["tenthHouse", "mercuryHint"],
  FINANCE: ["secondHouse", "jupiterHint"],
  TIMING: ["currentDasha", "transitHint", "moonSign"],
  SPIRITUALITY: ["ninthHouse", "jupiterHint"],
  GENERAL: ["moonSign"],
};

const FACTOR_LABELS: Record<string, string> = {
  moonSign: "Moon sign tendency",
  lagna: "Lagna temperament",
  seventhHouse: "7th house themes",
  fifthHouse: "5th house themes",
  tenthHouse: "10th house themes",
  secondHouse: "2nd house themes",
  ninthHouse: "9th house themes",
  currentDasha: "Current dasha period",
  transitHint: "Current transit tone",
  navamsaHint: "Navamsa marriage tone",
  venusHint: "Venus relationship tone",
  jupiterHint: "Jupiter expansion tone",
  saturnHint: "Saturn discipline tone",
  mercuryHint: "Mercury commerce tone",
  sunHint: "Sun authority tone",
};

export function buildRelevantChartSlice(options: {
  topic: ActiveTopic;
  stage: ConsultationStage;
  chartContext?: Record<string, unknown>;
  alreadyMentioned: string[];
  chartNeeded: boolean;
}): RelevantChartSlice | undefined {
  if (!options.chartNeeded || !options.chartContext) {
    return undefined;
  }

  if (["GREETING", "UNDERSTANDING", "QUESTIONING", "CRISIS"].includes(options.stage)) {
    return undefined;
  }

  const enriched = enrichChart(options.chartContext);
  const priorities = TOPIC_FACTOR_PRIORITY[options.topic] ?? ["moonSign"];

  for (const key of priorities) {
    if (options.alreadyMentioned.includes(key)) {
      continue;
    }

    const value = enriched[key];
    if (!value) {
      continue;
    }

    return {
      factors: { [FACTOR_LABELS[key] ?? key]: value },
      instruction: `You may reference ONLY this one chart factor naturally: ${FACTOR_LABELS[key] ?? key} — ${value}. Do not mention any other placement.`,
    };
  }

  return undefined;
}

function enrichChart(chart: Record<string, unknown>): Record<string, string> {
  const moon = typeof chart.moonSign === "string" ? chart.moonSign : undefined;
  const lagna = typeof chart.lagna === "string" ? chart.lagna : undefined;

  return {
    moonSign: moon ? `${moon} emotional pattern` : "",
    lagna: lagna ? `${lagna} outer temperament` : "",
    seventhHouse: moon ? "partnership house active in current concern" : "",
    fifthHouse: "children and creativity themes",
    tenthHouse: "career and public life themes",
    secondHouse: "wealth and resources themes",
    ninthHouse: "dharma and spiritual themes",
    currentDasha: "present planetary period influences timing",
    transitHint: "current transits colour the next few months",
    navamsaHint: "deeper marriage chart supports caution before commitment",
    venusHint: moon ? "Venus-ruled relationship sensitivity" : "",
    jupiterHint: "Jupiter supports gradual growth",
    saturnHint: "Saturn asks for patience and discipline",
    mercuryHint: "Mercury favours communication and commerce",
    sunHint: "Sun highlights authority and visibility",
  };
}

export function extractMentionedFactors(reply: string): string[] {
  const keys: string[] = [];
  if (/moon/i.test(reply)) keys.push("moonSign");
  if (/lagna|ascendant/i.test(reply)) keys.push("lagna");
  if (/7th|seventh house/i.test(reply)) keys.push("seventhHouse");
  if (/dasha/i.test(reply)) keys.push("currentDasha");
  if (/transit/i.test(reply)) keys.push("transitHint");
  if (/navamsa/i.test(reply)) keys.push("navamsaHint");
  return keys;
}
