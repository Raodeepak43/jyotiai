"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type TabItem = {
  id: string;
  label: string;
  href: string;
};

type TabBarProps = {
  tabs: TabItem[];
  className?: string;
};

export function TabBar({ tabs, className = "" }: TabBarProps) {
  const pathname = usePathname();

  return (
    <div
      className={[
        "flex gap-1 rounded-pill border border-line bg-ink-2 p-1",
        className,
      ].join(" ")}
    >
      {tabs.map((tab) => {
        const active =
          pathname === tab.href || pathname.startsWith(`${tab.href}/`);

        return (
          <Link
            key={tab.id}
            href={tab.href}
            className={[
              "flex-1 rounded-pill px-3 py-2 text-center text-[11px] transition-colors",
              active
                ? "bg-gold font-medium text-gold-text"
                : "text-muted hover:text-cream",
            ].join(" ")}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
