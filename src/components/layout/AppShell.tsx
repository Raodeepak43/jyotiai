import { ReactNode } from "react";
import { BottomNav } from "@/components/layout/BottomNav";

export function AppShell({
  children,
  className = "",
  showNav = true,
}: {
  children: ReactNode;
  className?: string;
  showNav?: boolean;
}) {
  return (
    <div
      className={[
        "mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-ink px-4 pb-[18px] pt-[15px] text-cream",
        className,
      ].join(" ")}
    >
      {children}
      {showNav ? <BottomNav /> : null}
    </div>
  );
}
