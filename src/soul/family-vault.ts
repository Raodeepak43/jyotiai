import type { FamilyChart } from "@/lib/types/app";

export type FamilyVaultEntry = {
  id: string;
  label: string;
  relation?: string;
  name: string;
  lagna?: string;
  moonSign?: string;
};

export function buildFamilyVault(familyCharts: FamilyChart[]): FamilyVaultEntry[] {
  return familyCharts.map((chart) => ({
    id: chart.id,
    label: chart.label,
    relation: chart.relation,
    name: chart.name,
    lagna: chart.chartSummary?.lagna,
    moonSign: chart.chartSummary?.moonSign,
  }));
}

export function familyVaultPromptBlock(
  entries: Array<{
    label: string;
    name: string;
    relation?: string;
    lagna?: string;
    moonSign?: string;
  }>,
): string {
  if (!entries.length) return "";

  const lines = ["=== FAMILY VAULT (already known) ==="];
  for (const entry of entries.slice(0, 8)) {
    const chart = [entry.lagna, entry.moonSign].filter(Boolean).join(", ");
    lines.push(
      `${entry.label}: ${entry.name}${entry.relation ? ` (${entry.relation})` : ""}${chart ? ` — ${chart}` : ""}`,
    );
  }
  return lines.join("\n");
}
