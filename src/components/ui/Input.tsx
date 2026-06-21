import { InputHTMLAttributes, forwardRef } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement>;

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className = "", ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      className={[
        "h-11 w-full rounded-field border border-line bg-ink-2 px-3 text-xs text-cream",
        "placeholder:text-muted focus:border-border-strong focus:outline-none",
        className,
      ].join(" ")}
      {...props}
    />
  );
});
