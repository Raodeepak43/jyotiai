type ToggleProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
};

export function Toggle({
  checked,
  onChange,
  label,
  disabled = false,
  className = "",
}: ToggleProps) {
  return (
    <label
      className={[
        "inline-flex items-center gap-2",
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
        className,
      ].join(" ")}
    >
      {label ? <span className="text-xs text-cream">{label}</span> : null}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={[
          "relative h-[17px] w-[30px] rounded-pill border transition-colors",
          checked ? "border-gold bg-gold" : "border-line bg-ink-2",
        ].join(" ")}
      >
        <span
          className={[
            "absolute top-[2px] h-[11px] w-[11px] rounded-pill transition-transform",
            checked
              ? "translate-x-[15px] bg-gold-text"
              : "translate-x-[3px] bg-cream",
          ].join(" ")}
        />
      </button>
    </label>
  );
}
