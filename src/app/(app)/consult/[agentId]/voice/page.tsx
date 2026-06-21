import VoiceClient from "./VoiceClient";

export default async function VoicePage({
  params,
}: {
  params: Promise<{ agentId: string }>;
}) {
  const { agentId } = await params;
  return <VoiceClient agentId={agentId} />;
}
