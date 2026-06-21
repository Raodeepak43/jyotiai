"use client";

import { isAgentId } from "@/lib/agents";
import { VoiceScreen } from "@/components/voice/VoiceScreen";

export default function VoiceClient({ agentId }: { agentId: string }) {
  const resolved = isAgentId(agentId) ? agentId : "meera";
  return <VoiceScreen agentId={resolved} />;
}
