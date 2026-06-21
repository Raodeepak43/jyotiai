type StepDotsProps = {
  total?: number;
  active: number;
};

export function StepDots({ total = 4, active }: StepDotsProps) {
  return (
    <div className="mb-[18px] flex gap-[5px]">
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={[
            "h-[3px] w-5 rounded-sm",
            index + 1 === active ? "bg-gold" : "bg-border-strong",
          ].join(" ")}
        />
      ))}
    </div>
  );
}
