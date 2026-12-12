import { cn } from "@/lib/utils";

/** Scorul early (0–100) ca inel. Peste prag → culoarea radarului. */
export function ScoreRing({
  score,
  size = 64,
  threshold = 60,
  className,
}: {
  score: number;
  size?: number;
  threshold?: number;
  className?: string;
}) {
  const stroke = 6;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const hot = score >= threshold;
  return (
    <div
      className={cn("relative grid place-items-center", className)}
      style={{ width: size, height: size }}
      title={`Scor early: ${score}/100`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-muted" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - score / 100)}
          className={hot ? "stroke-radar" : "stroke-muted-foreground"}
        />
      </svg>
      <span className="absolute font-mono text-lg font-semibold tabular-nums">{score}</span>
    </div>
  );
}
