import { cn } from "@/lib/utils";

/** Ecran radar decorativ: cercuri concentrice, o rază care se rotește și „blip”-uri. */
export function RadarSweep({
  className,
  blips = [],
}: {
  className?: string;
  blips?: { x: number; y: number; hot?: boolean }[]; // procente 0–100 față de centru
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "relative aspect-square overflow-hidden rounded-full border border-radar/30 bg-radar/[0.03]",
        className,
      )}
    >
      {[25, 50, 75].map((r) => (
        <div
          key={r}
          className="absolute rounded-full border border-radar/15"
          style={{ inset: `${r / 2}%` }}
        />
      ))}
      <div className="absolute inset-x-0 top-1/2 h-px bg-radar/15" />
      <div className="absolute inset-y-0 left-1/2 w-px bg-radar/15" />
      <div className="radar-beam absolute inset-0 rounded-full" />
      {blips.map((b, i) => (
        <span
          key={i}
          className={cn(
            "radar-blip absolute size-2 rounded-full",
            b.hot ? "bg-gold shadow-[0_0_12px_var(--gold)]" : "bg-radar shadow-[0_0_10px_var(--radar)]",
          )}
          style={{ left: `${b.x}%`, top: `${b.y}%`, animationDelay: `${i * 0.6}s` }}
        />
      ))}
    </div>
  );
}
