import type { AgentId } from "@/lib/agents";
import type { ActiveTopic } from "@/lib/orchestration/types";
import type { AgentAffinities } from "@/lib/orchestration/types";

const TOPIC_AGENT: Partial<Record<ActiveTopic, AgentId>> = {
  LOVE: "meera",
  BREAKUP: "meera",
  CHEATING: "meera",
  MARRIAGE: "raghav",
  CHILDREN: "raghav",
  CAREER: "vikram",
  BUSINESS: "vikram",
  FINANCE: "vikram",
  TIMING: "kaal",
  SPIRITUALITY: "raghav",
};

export function updateAgentAffinities(
  affinities: AgentAffinities,
  topic: ActiveTopic,
): AgentAffinities {
  const agent = TOPIC_AGENT[topic];
  if (!agent) {
    return affinities;
  }

  return {
    ...affinities,
    [agent]: (affinities[agent] ?? 0) + 1,
  };
}

export function suggestPreferredAgent(
  affinities: AgentAffinities,
): AgentId | undefined {
  const entries = Object.entries(affinities) as Array<[AgentId, number]>;
  if (!entries.length) {
    return undefined;
  }

  entries.sort((a, b) => b[1] - a[1]);
  const [topAgent, count] = entries[0];
  const total = entries.reduce((sum, [, value]) => sum + value, 0);

  if (total >= 5 && count / total >= 0.5) {
    return topAgent;
  }

  return undefined;
}
