export function ConciergeBar() {
  return (
    <div className="mb-3.5 flex items-center gap-2 rounded-card border border-line bg-card px-3 py-[11px]">
      <svg
        width="13"
        height="13"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="shrink-0 text-gold"
        aria-hidden
      >
        <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z" />
      </svg>
      <span className="text-xs text-muted">Just ask Jyoti…</span>
    </div>
  );
}
