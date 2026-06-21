import { LabelHTMLAttributes } from "react";

type LabelProps = LabelHTMLAttributes<HTMLLabelElement>;

export function Label({ className = "", children, ...props }: LabelProps) {
  return (
    <label
      className={["mb-1.5 block text-[10px] text-muted", className].join(" ")}
      {...props}
    >
      {children}
    </label>
  );
}
