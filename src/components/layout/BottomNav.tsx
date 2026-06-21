"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/home", label: "Home" },
  { href: "/charts", label: "Charts" },
  { href: "/daily", label: "Destiny" },
  { href: "/match", label: "Match" },
  { href: "/profile", label: "Profile" },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="mt-auto flex justify-between border-t border-line pt-[11px]">
      {NAV.map((item) => {
        const active =
          pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={[
              "flex flex-col items-center gap-[3px] text-[8px]",
              active ? "text-gold" : "text-faint",
            ].join(" ")}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
