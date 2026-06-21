"use client";

import Link from "next/link";
import { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/Card";
import { ListRow } from "@/components/ui/ListRow";
import { DISCLAIMER, LEGAL_SECTIONS } from "@/lib/constants/content";

export default function LegalPage() {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <AppShell showNav={false}>
      <Link href="/profile" className="mb-4 text-xs text-muted">
        ← Profile
      </Link>
      <h1 className="mb-3 text-base font-medium">Legal</h1>

      {LEGAL_SECTIONS.map((section) => (
        <div key={section.title}>
          <ListRow
            label={section.title}
            onClick={() =>
              setExpanded(expanded === section.title ? null : section.title)
            }
          />
          {expanded === section.title && (
            <Card className="mb-2 p-3 text-[11px] leading-relaxed text-muted">
              {section.body}
            </Card>
          )}
        </div>
      ))}

      <p className="mt-auto border-t border-line pt-4 text-[10px] leading-relaxed text-muted">
        {DISCLAIMER}
      </p>
    </AppShell>
  );
}
