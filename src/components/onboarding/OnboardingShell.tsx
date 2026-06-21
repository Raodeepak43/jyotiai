import { ReactNode } from "react";

type OnboardingShellProps = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
};

export function OnboardingShell({
  title,
  subtitle,
  children,
}: OnboardingShellProps) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-ink px-4 py-[15px]">
      <header className="mb-4">
        <h1 className="text-base font-semibold text-cream">{title}</h1>
        {subtitle ? (
          <p className="mt-1 text-xs text-muted">{subtitle}</p>
        ) : null}
      </header>
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  );
}
