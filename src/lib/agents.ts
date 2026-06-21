import { JYOTI_SYSTEM_PROMPT } from "@/lib/agents/jyoti-prompt";
import { KAAL_SYSTEM_PROMPT } from "@/lib/agents/kaal-prompt";
import { MEERA_SYSTEM_PROMPT } from "@/lib/agents/meera-prompt";
import { RAGHAV_SYSTEM_PROMPT } from "@/lib/agents/raghav-prompt";
import { VIKRAM_SYSTEM_PROMPT } from "@/lib/agents/vikram-prompt";

export type AgentId = "meera" | "raghav" | "vikram" | "kaal" | "jyoti";

export type AgentConfig = {
  id: AgentId;
  name: string;
  initials: string;
  specialty: string;
  systemPrompt: string;
};

export const AGENTS: Record<AgentId, AgentConfig> = {
  meera: {
    id: "meera",
    name: "Meera",
    initials: "M",
    specialty: "Love & relationships",
    systemPrompt: MEERA_SYSTEM_PROMPT,
  },
  raghav: {
    id: "raghav",
    name: "Pandit Raghav",
    initials: "PR",
    specialty: "Marriage & family",
    systemPrompt: RAGHAV_SYSTEM_PROMPT,
  },
  vikram: {
    id: "vikram",
    name: "Acharya Vikram",
    initials: "AV",
    specialty: "Career & wealth",
    systemPrompt: VIKRAM_SYSTEM_PROMPT,
  },
  kaal: {
    id: "kaal",
    name: "Kaal",
    initials: "K",
    specialty: "Timing & muhurat",
    systemPrompt: KAAL_SYSTEM_PROMPT,
  },
  jyoti: {
    id: "jyoti",
    name: "Jyoti",
    initials: "J",
    specialty: "Spiritual companion",
    systemPrompt: JYOTI_SYSTEM_PROMPT,
  },
};

export const AGENT_LIST = Object.values(AGENTS);

export function isAgentId(value: string): value is AgentId {
  return value in AGENTS;
}

export function getAgent(id: string): AgentConfig | undefined {
  return isAgentId(id) ? AGENTS[id] : undefined;
}

export function getAgentOrDefault(id: string): AgentConfig {
  return getAgent(id) ?? AGENTS.meera;
}
