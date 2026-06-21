import type { AgentId } from "@/lib/agents";
import { JYOTI_SYSTEM_PROMPT } from "@/lib/agents/jyoti-prompt";
import { KAAL_SYSTEM_PROMPT } from "@/lib/agents/kaal-prompt";
import { MEERA_SYSTEM_PROMPT } from "@/lib/agents/meera-prompt";
import { RAGHAV_SYSTEM_PROMPT } from "@/lib/agents/raghav-prompt";
import { VIKRAM_SYSTEM_PROMPT } from "@/lib/agents/vikram-prompt";

/** Agents with a dedicated full system prompt block in orchestration. */
export const AGENT_SYSTEM_PROMPTS: Partial<Record<AgentId, string>> = {
  meera: MEERA_SYSTEM_PROMPT,
  raghav: RAGHAV_SYSTEM_PROMPT,
  vikram: VIKRAM_SYSTEM_PROMPT,
  kaal: KAAL_SYSTEM_PROMPT,
  jyoti: JYOTI_SYSTEM_PROMPT,
};

export function getAgentSystemPrompt(agentId: AgentId): string | undefined {
  return AGENT_SYSTEM_PROMPTS[agentId];
}

export function hasDedicatedSystemPrompt(agentId: AgentId): boolean {
  return agentId in AGENT_SYSTEM_PROMPTS;
}
