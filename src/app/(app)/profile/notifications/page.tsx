"use client";

import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";

const NOTIFICATIONS = [
  { title: "Your daily horoscope is ready", time: "8 min ago", unread: true },
  { title: "Saturn transit alert for you", time: "3 hr ago", unread: true },
  { title: "Best muhurat reminder — Tuesday", time: "Yesterday", unread: false },
];

export default function NotificationsPage() {
  return (
    <AppShell showNav={false}>
      <Link href="/profile" className="mb-4 text-xs text-muted">
        ← Profile
      </Link>
      <h1 className="mb-4 text-base font-medium">Notifications</h1>

      {NOTIFICATIONS.map((item) => (
        <div
          key={item.title}
          className="flex items-start gap-2 border-b border-line py-3 text-xs"
        >
          <span
            className={[
              "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full",
              item.unread ? "bg-gold" : "bg-transparent",
            ].join(" ")}
          />
          <div>
            <p className={item.unread ? "text-cream" : "text-muted"}>
              {item.title}
            </p>
            <p className="mt-0.5 text-[10px] text-muted">{item.time}</p>
          </div>
        </div>
      ))}
    </AppShell>
  );
}
