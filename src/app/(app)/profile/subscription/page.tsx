"use client";

import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { ListRow } from "@/components/ui/ListRow";
import { useUserProfile } from "@/hooks/useUserProfile";

export default function SubscriptionPage() {
  const { profile } = useUserProfile();
  const isPremium = profile?.subscriptionStatus === "premium";

  return (
    <AppShell showNav={false}>
      <Link href="/profile" className="mb-4 text-xs text-muted">
        ← Profile
      </Link>
      <h1 className="mb-4 text-base font-medium">Subscription</h1>

      <Card className="mb-4 p-4">
        {isPremium ? (
          <Chip variant="success" className="mb-2">
            Active
          </Chip>
        ) : (
          <Chip variant="gold" className="mb-2">
            Free tier
          </Chip>
        )}
        <p className="text-sm">
          {isPremium ? "Premium — ₹99/month" : "Free — unlimited questions"}
        </p>
        <p className="mt-1 text-[11px] text-muted">
          {isPremium ? "Renews on 21 July 2026" : "₹99/month after upgrade"}
        </p>
      </Card>

      <ListRow label="Payment method" detail="Coming soon" />
      <ListRow label="Billing history" detail="Coming soon" />

      <p className="mt-auto pt-6 text-center text-[11px] text-muted">
        Cancel subscription — Coming soon
      </p>
    </AppShell>
  );
}
