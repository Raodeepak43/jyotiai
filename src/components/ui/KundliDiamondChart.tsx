type KundliDiamondChartProps = {
  size?: number;
  className?: string;
};

export function KundliDiamondChart({
  size = 190,
  className = "",
}: KundliDiamondChartProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 320 320"
      className={className}
      aria-hidden
    >
      <rect
        x="60"
        y="60"
        width="200"
        height="200"
        fill="none"
        stroke="var(--gold)"
        strokeWidth="1"
      />
      <line x1="60" y1="60" x2="260" y2="260" stroke="var(--gold)" strokeWidth="1" />
      <line x1="260" y1="60" x2="60" y2="260" stroke="var(--gold)" strokeWidth="1" />
      <line x1="160" y1="60" x2="260" y2="160" stroke="var(--gold)" strokeWidth="1" />
      <line x1="260" y1="160" x2="160" y2="260" stroke="var(--gold)" strokeWidth="1" />
      <line x1="160" y1="260" x2="60" y2="160" stroke="var(--gold)" strokeWidth="1" />
      <line x1="60" y1="160" x2="160" y2="60" stroke="var(--gold)" strokeWidth="1" />
      <g fill="var(--cream)" fontFamily="Inter, sans-serif" fontSize="12" textAnchor="middle">
        <text x="160" y="114">1</text>
        <text x="210" y="80">2</text>
        <text x="243" y="114">3</text>
        <text x="210" y="164">4</text>
        <text x="243" y="214">5</text>
        <text x="210" y="247">6</text>
        <text x="160" y="214">7</text>
        <text x="110" y="247">8</text>
        <text x="77" y="214">9</text>
        <text x="110" y="164">10</text>
        <text x="77" y="114">11</text>
        <text x="110" y="80">12</text>
      </g>
    </svg>
  );
}
