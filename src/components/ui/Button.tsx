import { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
  fullWidth?: boolean;
};

const variantClasses = {
  primary:
    "bg-gold text-gold-text hover:brightness-110 disabled:bg-gold/40 disabled:text-gold-text/60",
  secondary:
    "border border-border-strong bg-transparent text-cream hover:bg-white/[0.03] disabled:opacity-50",
  ghost: "text-muted hover:text-cream disabled:opacity-50",
};

export function Button({
  variant = "primary",
  fullWidth = false,
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={[
        "inline-flex min-h-[44px] items-center justify-center rounded-[10px] px-6 py-3 text-xs font-semibold transition-colors",
        "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-border-strong",
        variantClasses[variant],
        fullWidth ? "w-full" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {children}
    </button>
  );
}
