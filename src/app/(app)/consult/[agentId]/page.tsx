import ConsultClient from "./ConsultClient";

export default async function ConsultPage({
  params,
  searchParams,
}: {
  params: Promise<{ agentId: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { agentId } = await params;
  const { q } = await searchParams;
  return <ConsultClient agentId={agentId} initialMessage={q} />;
}
