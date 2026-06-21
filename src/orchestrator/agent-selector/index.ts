import type { AgentId } from "@/lib/agents";
import { routeQuestionToAgent } from "@/lib/concierge/routeAgent";
import { isAgentId } from "@/lib/agents";

export function resolveAgentId(
  requested: string | undefined,
  message: string,
): AgentId {
  if (requested && isAgentId(requested)) {
    return requested;
  }
  return routeQuestionToAgent(message);
}

export function selectAgentForVoice(options: {
  agent?: string;
  message: string;
  currentAgent?: AgentId;
}): AgentId {
  if (options.agent && isAgentId(options.agent)) {
    return options.agent;
  }
  if (options.currentAgent) {
    return options.currentAgent;
  }
  return routeQuestionToAgent(options.message);
}
