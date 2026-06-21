"use client";

import { isAgentId } from "@/lib/agents";
import { AgentChat } from "@/components/chat/AgentChat";

export default function ConsultClient({
  agentId,
  initialMessage,
}: {
  agentId: string;
  initialMessage?: string;
}) {
  const resolved = isAgentId(agentId) ? agentId : "meera";
  return <AgentChat agentId={resolved} initialMessage={initialMessage} />;
}
