import { Card } from "@/components/ui/Card";

type AgentCardProps = {
  initials: string;
  name: string;
  specialty: string;
};

export function AgentCard({ initials, name, specialty }: AgentCardProps) {
  return (
    <Card className="p-3">
      <div className="mb-2 flex h-[34px] w-[34px] items-center justify-center rounded-avatar border border-line bg-ink-2 text-xs font-semibold text-gold">
        {initials}
      </div>
      <p className="text-xs font-semibold">{name}</p>
      <p className="text-[10px] text-muted">{specialty}</p>
      <p className="mt-1.5 flex items-center gap-1 text-[9px] text-muted">
        <span className="h-[5px] w-[5px] rounded-pill bg-success" />
        Online
      </p>
    </Card>
  );
}
