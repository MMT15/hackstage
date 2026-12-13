import Link from "next/link";
import { USING_MOCK } from "@/lib/api";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-6 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2 whitespace-nowrap font-semibold tracking-tight">
          <span className="relative flex size-2.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-radar opacity-60" />
            <span className="relative inline-flex size-2.5 rounded-full bg-radar" />
          </span>
          Trend Radar
        </Link>
        <nav className="flex items-center gap-4 overflow-x-auto whitespace-nowrap text-sm text-muted-foreground">
          <Link href="/catalog" className="font-medium text-foreground transition-colors hover:text-radar">
            Catalogul vostru
          </Link>
          <Link href="/raport" className="transition-colors hover:text-foreground">
            Raport
          </Link>
          <Link href="/" className="transition-colors hover:text-foreground">
            Radar
          </Link>
          <Link href="/trenduri" className="transition-colors hover:text-foreground">
            Trenduri
          </Link>
          <Link href="/backtest/pretty-little-baby" className="transition-colors hover:text-foreground">
            Backtest
          </Link>
          <Link href="/predictie" className="transition-colors hover:text-foreground">
            Predicție
          </Link>
          <Link href="/brief" className="transition-colors hover:text-foreground">
            Brief
          </Link>
          <Link href="/metodologie" className="hidden transition-colors hover:text-foreground sm:inline">
            Metodologie
          </Link>
        </nav>
        {USING_MOCK && (
          <span className="ml-auto rounded-full border border-gold/40 px-2 py-0.5 font-mono text-[11px] text-gold">
            date mock
          </span>
        )}
      </div>
    </header>
  );
}
