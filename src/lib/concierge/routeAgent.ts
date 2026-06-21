import type { AgentId } from "@/lib/agents";
import { routeQuestionToAgent as routeByIntent } from "@/lib/intent/router";

/** Route a concierge question to the best specialist agent. */
export function routeQuestionToAgent(question: string): AgentId {
  return routeByIntent(question);
}
