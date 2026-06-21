import type { PanelResponse } from "@/lib/types/app";

export type PanelAgentOpinion = {
  name: string;
  opinion: string;
};

export type ValidatedPanelResponse = {
  consensus: string;
  agents: PanelAgentOpinion[];
  confidence: number;
};

const PANEL_AGENT_NAMES = new Set(["Meera", "Raghav", "Kaal"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function parseAgent(value: unknown): PanelAgentOpinion | null {
  if (!isRecord(value)) return null;

  const name = typeof value.name === "string" ? value.name.trim() : "";
  const opinion =
    typeof value.opinion === "string"
      ? value.opinion.trim()
      : typeof value.reply === "string"
        ? value.reply.trim()
        : "";

  if (!name || !opinion) return null;

  return { name, opinion };
}

export function validatePanelResponse(raw: unknown): ValidatedPanelResponse {
  if (!isRecord(raw)) {
    return emptyPanelResponse("Invalid panel payload.");
  }

  const consensus =
    typeof raw.consensus === "string"
      ? raw.consensus.trim()
      : typeof raw.verdict === "string"
        ? raw.verdict.trim()
        : "";

  const agentsRaw = Array.isArray(raw.agents) ? raw.agents : [];
  const agents = agentsRaw
    .map(parseAgent)
    .filter((agent): agent is PanelAgentOpinion => agent !== null);

  const confidence =
    typeof raw.confidence === "number" && Number.isFinite(raw.confidence)
      ? Math.min(100, Math.max(0, Math.round(raw.confidence)))
      : estimatePanelConfidence(agents.length, consensus);

  if (!consensus && !agents.length) {
    return emptyPanelResponse("Panel returned no usable content.");
  }

  return {
    consensus: consensus || "The panel could not reach a clear consensus on this yet.",
    agents,
    confidence,
  };
}

export function toPanelResponse(validated: ValidatedPanelResponse): PanelResponse {
  return {
    consensus: validated.consensus,
    agents: validated.agents,
    confidence: validated.confidence,
    verdict: validated.consensus,
  };
}

function estimatePanelConfidence(agentCount: number, consensus: string): number {
  let score = 40 + agentCount * 15;
  if (consensus.length > 80) score += 10;
  return Math.min(95, score);
}

function emptyPanelResponse(reason: string): ValidatedPanelResponse {
  return {
    consensus: reason,
    agents: [],
    confidence: 0,
  };
}

export function normalizePanelAgentNames(agents: PanelAgentOpinion[]): PanelAgentOpinion[] {
  return agents.map((agent) => ({
    ...agent,
    name: PANEL_AGENT_NAMES.has(agent.name) ? agent.name : agent.name,
  }));
}
