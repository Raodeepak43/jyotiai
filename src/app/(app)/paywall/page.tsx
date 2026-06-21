"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

const FEATURES = [
  "Unlimited questions across all agents",
  "The Panel — multi-agent consultations",
  "Priority responses from Kaal",
  "Family Vault — unlimited charts",
];

export default function PaywallPage() {
  const router = useRouter();

  return (
    <AppShell showNav={false}>
      <button
        type="button"
        onClick={() => router.back()}
        className="mb-4 text-xs text-muted"
      >
        ← Back
      </button>
      <h1 className="mb-2 text-base font-medium">
        You&apos;ve used your 3 free questions today
      </h1>
      <p className="mb-5 text-xs text-muted">
        Upgrade for unlimited guidance from every agent.
      </p>

      <Card className="mb-5 p-4">
        <ul className="space-y-2 text-xs">
          {FEATURES.map((feature) => (
            <li key={feature} className="flex items-start gap-2">
              <span className="text-success">✓</span>
              <span>{feature}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-baseline gap-1">
          <span className="text-2xl text-gold">₹99</span>
          <span className="text-[11px] text-muted">/ month</span>
        </div>
      </Card>

      <Button fullWidth onClick={() => router.push("/profile/subscription")}>
        Upgrade to Premium
      </Button>
      <p className="mt-3 text-center text-[10px] text-muted">
        Cancel anytime in Profile → Subscription
      </p>
    </AppShell>
  );
}
