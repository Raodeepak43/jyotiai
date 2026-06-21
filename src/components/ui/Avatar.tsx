type AvatarProps = {
  label: string;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const sizes = {
  sm: "h-[34px] w-[34px] text-xs rounded-avatar",
  md: "h-12 w-12 text-sm rounded-[14px]",
  lg: "h-[50px] w-[50px] text-[17px] rounded-[14px]",
};

export function Avatar({ label, size = "sm", className = "" }: AvatarProps) {
  return (
    <div
      className={[
        "flex shrink-0 items-center justify-center border border-line bg-ink-2 font-medium text-gold",
        sizes[size],
        className,
      ].join(" ")}
    >
      {label.slice(0, 2)}
    </div>
  );
}
