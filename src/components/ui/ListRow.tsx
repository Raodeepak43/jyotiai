import Link from "next/link";
import { ButtonHTMLAttributes, ReactNode } from "react";

type ListRowProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
  detail?: string;
  trailing?: ReactNode;
  destructive?: boolean;
  danger?: boolean;
  href?: string;
};

export function ListRow({
  label,
  detail,
  trailing,
  destructive = false,
  danger = false,
  href,
  className = "",
  ...props
}: ListRowProps) {
  const isDestructive = destructive || danger;
  const classes = [
    "flex w-full items-center justify-between border-b border-line py-[11px] text-left text-xs",
    isDestructive ? "text-danger" : "text-cream",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      <span>
        <span className="block">{label}</span>
        {detail ? (
          <span className="mt-0.5 block text-[10px] text-muted">{detail}</span>
        ) : null}
      </span>
      <span className="text-faint">{trailing ?? "›"}</span>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={classes}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" className={classes} {...props}>
      {content}
    </button>
  );
}
