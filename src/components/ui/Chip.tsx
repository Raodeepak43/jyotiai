type ChipProps = {
  children: React.ReactNode;
  variant?: "default" | "gold" | "outline" | "success";
  className?: string;
};

const variants = {
  default: "border border-line text-muted",
  gold: "border border-accent-dim bg-accent-soft text-gold",
  outline: "border border-line text-muted",
  success: "border border-success/30 text-success",
};

export function Chip({
  children,
  variant = "default",
  className = "",
}: ChipProps) {
  return (
    <span
      className={[
        "inline-flex whitespace-nowrap rounded-pill px-[11px] py-1.5 text-[10px]",
        variants[variant],
        className,
      ].join(" ")}
    >
      {children}
    </span>
  );
}
