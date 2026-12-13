import Link from "next/link";
import { USING_MOCK } from "@/lib/api";
import { RADAR_EXEMPLU } from "@/lib/radar-exemplu";

// D19: doar paginile pe piese Global Records (fără trendurile vechi și fără pitch-ul cu ele).
const NAV = [
  { href: "/catalog", label: "Catalogul vostru" },
  { href: "/raport", label: "Raport" },
  { href: "/", label: "Radar" },
  { href: "/backtest/rampampam", label: "Backtest" },
  { href: "/metodologie", label: "Metodologie" },
];

// Header plutitor: o pastilă cu fundal blurat, care lasă conținutul să curgă pe sub ea.
export function SiteHeader() {
  return (
    <header className="pointer-events-none sticky top-0 z-30 px-3 pt-3">
      <div className="pointer-events-auto mx-auto flex h-12 w-full max-w-6xl items-center gap-2 rounded-full border border-border bg-background/70 pr-2 pl-4 shadow-lg shadow-black/20 backdrop-blur-xl backdrop-saturate-150">
        <Link href="/" className="mr-2 flex shrink-0 items-center gap-2 font-semibold tracking-tight whitespace-nowrap">
          <span className="relative flex size-2.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-radar opacity-60" />
            <span className="relative inline-flex size-2.5 rounded-full bg-radar" />
          </span>
          Trend Radar
        </Link>
        <nav className="flex min-w-0 items-center overflow-x-auto text-sm text-muted-foreground [scrollbar-width:none]">
          {NAV.map((n, i) => (
            <Link
              key={n.href}
              href={n.href}
              className={`shrink-0 rounded-full px-3 py-1.5 transition-colors hover:bg-foreground/[0.06] hover:text-foreground ${i > 2 ? "hidden sm:inline" : ""}`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        {(USING_MOCK || RADAR_EXEMPLU) && (
          <span className="ml-auto hidden shrink-0 rounded-full bg-gold/10 px-2.5 py-1 text-xs text-gold ring-1 ring-gold/30 sm:inline">
            {RADAR_EXEMPLU ? "date de exemplu" : "date mock"}
          </span>
        )}
      </div>
    </header>
  );
}
