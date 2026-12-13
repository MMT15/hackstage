import Link from "next/link";
import { cn } from "@/lib/utils";

export interface RadarBlip {
  /** Unghiul, în grade, în sensul acelor de ceasornic de la ora 12. */
  angle: number;
  /** 0 = centru, 1 = marginea radarului. */
  distance: number;
  hot?: boolean;
  label?: string;
  detail?: string;
  href?: string;
}

/**
 * Ecranul radar: raza se rotește, iar fiecare blip se aprinde exact când trece raza peste el,
 * apoi se stinge încet (ca pe un radar real). Doar CSS, fără JavaScript în browser.
 */
export function RadarSweep({
  className,
  blips = [],
  threshold,
  thresholdLabel,
}: {
  className?: string;
  blips?: RadarBlip[];
  /** Cercul pragului de alertă, ca distanță 0–1 față de centru. */
  threshold?: number;
  thresholdLabel?: string;
}) {
  return (
    <div
      className={cn(
        "radar-scope relative aspect-square rounded-full border border-radar/30 bg-[radial-gradient(circle,oklch(0.84_0.19_152/7%),transparent_70%)]",
        className,
      )}
    >
      {/* Grila: cercuri și axe */}
      <div aria-hidden className="absolute inset-0 overflow-hidden rounded-full">
        {[1 / 3, 2 / 3].map((f) => (
          <div
            key={f}
            className="absolute rounded-full border border-radar/15"
            style={{ inset: `${(1 - f) * 50}%` }}
          />
        ))}
        <div className="absolute inset-x-0 top-1/2 h-px bg-radar/15" />
        <div className="absolute inset-y-0 left-1/2 w-px bg-radar/15" />
        <div className="absolute inset-[6%] rounded-full border border-dashed border-radar/10" />
        {/* Raza: coadă în gradient + linia de front */}
        <div className="radar-beam absolute inset-0 rounded-full">
          <div className="absolute bottom-1/2 left-1/2 h-1/2 w-px -translate-x-1/2 bg-gradient-to-t from-radar/10 to-radar/80" />
        </div>
      </div>

      {threshold != null && (
        <div
          aria-hidden
          className="absolute rounded-full border border-dashed border-gold/50"
          style={{ inset: `${(1 - threshold) * 50}%` }}
        >
          {thresholdLabel && (
            <span className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 rounded-sm bg-background px-1 font-mono text-[9px] uppercase tracking-wider text-gold/80">
              {thresholdLabel}
            </span>
          )}
        </div>
      )}

      {blips.map((b, i) => (
        <Blip key={b.href ?? i} blip={b} />
      ))}

      <span aria-hidden className="absolute left-1/2 top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-radar/70" />
    </div>
  );
}

function Blip({ blip }: { blip: RadarBlip }) {
  const rad = (blip.angle * Math.PI) / 180;
  const r = Math.min(Math.max(blip.distance, 0), 1) * 50;
  const left = 50 + Math.sin(rad) * r;
  const top = 50 - Math.cos(rad) * r;
  // Raza ajunge la unghiul a după a/360 dintr-o rotație. Faza merge în CSS (globals.css, .radar-blip),
  // ca sincronizarea să rămână corectă și când durata rotației se schimbă (de ex. la „reduce motion”).
  const phase = (((blip.angle % 360) + 360) % 360) / 360;
  const labelLeft = left > 62; // eticheta spre interior, ca să nu iasă din radar

  const dot = (
    <>
      <span
        aria-hidden
        className={cn("radar-echo absolute inset-0 rounded-full border", blip.hot ? "border-gold" : "border-radar")}
        style={{ "--phase": phase } as React.CSSProperties}
      />
      <span
        aria-hidden
        className={cn(
          "radar-blip absolute inset-0 rounded-full",
          blip.hot ? "bg-gold shadow-[0_0_14px_var(--gold)]" : "bg-radar shadow-[0_0_12px_var(--radar)]",
        )}
        style={{ "--phase": phase } as React.CSSProperties}
      />
      {blip.label && (
        <span
          className={cn(
            "pointer-events-none absolute top-1/2 flex -translate-y-1/2 flex-col whitespace-nowrap font-mono text-[10px] leading-tight",
            labelLeft ? "right-full mr-2 items-end text-right" : "left-full ml-2",
          )}
        >
          <span className={cn("font-medium", blip.hot ? "text-gold" : "text-foreground/90")}>{blip.label}</span>
          {blip.detail && <span className="text-muted-foreground">{blip.detail}</span>}
        </span>
      )}
    </>
  );

  const pos = { left: `${left}%`, top: `${top}%` };
  const base = "group absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-[left,top] duration-500 ease-out";
  return blip.href ? (
    <Link
      href={blip.href}
      style={pos}
      title={[blip.label, blip.detail].filter(Boolean).join(" · ")}
      className={cn(base, "outline-none focus-visible:ring-2 focus-visible:ring-ring [&>.radar-blip]:transition-transform hover:[&>.radar-blip]:scale-150")}
    >
      {dot}
    </Link>
  ) : (
    <span style={pos} className={base} aria-hidden>
      {dot}
    </span>
  );
}
