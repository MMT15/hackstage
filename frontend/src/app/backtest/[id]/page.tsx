import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Info } from "lucide-react";
import { BacktestChart } from "@/components/backtest-chart";
import { CountUp } from "@/components/count-up";
import { LagChart } from "@/components/lag-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError, getBacktest, getTrends } from "@/lib/api";
import { fmtDate, weekStart } from "@/lib/format";
import type { Backtest, TrendSummary } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function BacktestPage({ params }: PageProps<"/backtest/[id]">) {
  return (
    <Suspense fallback={<BacktestSkeleton />}>
      <BacktestContent params={params} />
    </Suspense>
  );
}

async function BacktestContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const trends = await getTrends();
  const trend = trends.find((t) => t.id === id);

  let bt: Backtest | null = null;
  try {
    bt = await getBacktest(id);
  } catch (e) {
    if (!(e instanceof ApiError && e.status === 404)) throw e;
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-radar">Backtest</p>
        <TrendSwitcher trends={trends} current={id} />
      </div>

      {!bt ? (
        <Card>
          <CardContent className="flex items-center gap-2 text-sm text-muted-foreground">
            <Info className="size-4" />
            Nu avem încă backtest pentru {trend ? `„${trend.name}”` : "acest trend"}.
          </CardContent>
        </Card>
      ) : (
        <BacktestBody bt={bt} trend={trend} />
      )}
    </div>
  );
}

function BacktestBody({ bt, trend }: { bt: Backtest; trend?: TrendSummary }) {
  const best = [...bt.lag_correlation]
    .filter((l) => l.google_r != null)
    .sort((a, b) => (b.google_r ?? 0) - (a.google_r ?? 0))[0];

  return (
    <>
      <section className="grid items-end gap-8 lg:grid-cols-[1fr_auto]">
        <div className="flex flex-col gap-3">
          <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            {bt.alert_date == null ? (
              <>
                Cu acest eșantion, <span className="text-gold">nu am fi prins</span>{" "}
                {trend ? `„${trend.name}”` : "trendul"} înainte de vârf.
              </>
            ) : (
              <>
                Am fi prins {trend ? `„${trend.name}”` : "trendul"}{" "}
                {bt.lead_time_days != null ? (
                  <>
                    cu <span className="text-radar">{bt.lead_time_days} de zile</span> înainte de vârf.
                  </>
                ) : (
                  "înainte de vârf."
                )}
              </>
            )}
          </h1>
          {bt.alert_date == null && <p className="max-w-2xl text-sm text-gold/90 text-pretty">{bt.notes}</p>}
          <p className="max-w-2xl text-muted-foreground text-pretty">
            Am rulat scorul săptămână cu săptămână, doar cu datele disponibile în acel moment. Alerta pornește
            când scorul trece de pragul de {bt.threshold}. Vârful e momentul în care publicul larg caută piesa
            {bt.peak_source ? ` (${bt.peak_source})` : ""}.
          </p>
        </div>
        {bt.lead_time_days != null && (
          <div className="flex items-baseline gap-2 lg:justify-end">
            <CountUp to={bt.lead_time_days} className="font-mono text-7xl font-semibold tabular-nums text-radar" />
            <span className="text-lg text-muted-foreground">zile avans</span>
          </div>
        )}
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <Milestone label="Alerta noastră" date={bt.alert_date} accent="gold" />
        <Milestone label="Vârful public" date={bt.peak_date} hint={bt.peak_source ?? undefined} />
        <Card size="sm">
          <CardContent className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Cea mai bună corelație</span>
            <span className="font-mono text-2xl font-semibold tabular-nums">
              {best ? `r = ${best.google_r?.toFixed(2).replace(".", ",")}` : "—"}
            </span>
            {best && (
              <span className="text-xs text-muted-foreground">
                cu Google Trends, la {best.lag_weeks} săptămâni decalaj
              </span>
            )}
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Scorul nostru vs. interesul public</CardTitle>
          <CardDescription>
            Linia verde e scorul early. Aria aurie e Google Trends, linia albastră e Wikipedia (% din maxim).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <BacktestChart
            series={bt.series}
            threshold={bt.threshold}
            alertWeek={weekStart(bt.alert_date)}
            peakWeek={weekStart(bt.peak_date)}
          />
        </CardContent>
      </Card>

      {bt.lag_correlation.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Semnalul nostru anticipă interesul public</CardTitle>
            <CardDescription>
              Corelația dintre clipurile virale de pe TikTok și căutări crește când mutăm căutările cu câteva
              săptămâni mai târziu: TikTok-ul o ia înainte.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LagChart data={bt.lag_correlation} />
          </CardContent>
        </Card>
      )}

      {bt.notes && (
        <p className="flex items-start gap-2 text-xs text-muted-foreground">
          <Info className="mt-0.5 size-3.5 shrink-0" /> {bt.notes}
        </p>
      )}

      {trend && (
        <Link
          href={`/trends/${trend.id}`}
          className="flex w-fit items-center gap-1 text-sm text-radar hover:underline"
        >
          Detaliile trendului <ArrowRight className="size-4" />
        </Link>
      )}
    </>
  );
}

function TrendSwitcher({ trends, current }: { trends: TrendSummary[]; current: string }) {
  return (
    <nav className="flex flex-wrap gap-2">
      {trends.filter((t) => t.global_records).map((t) => (
        <Link
          key={t.id}
          href={`/backtest/${t.id}`}
          className={cn(
            "rounded-full border px-3 py-1 text-sm transition-colors",
            t.id === current
              ? "border-radar/50 bg-radar/10 text-radar"
              : "text-muted-foreground hover:border-foreground/30 hover:text-foreground",
          )}
        >
          {t.name}
        </Link>
      ))}
    </nav>
  );
}

function Milestone({
  label,
  date,
  hint,
  accent,
}: {
  label: string;
  date: string | null;
  hint?: string;
  accent?: "gold";
}) {
  return (
    <Card size="sm">
      <CardContent className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className={cn("font-mono text-2xl font-semibold tabular-nums", accent === "gold" && "text-gold")}>
          {fmtDate(date)}
        </span>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </CardContent>
    </Card>
  );
}

function BacktestSkeleton() {
  return (
    <div className="flex flex-col gap-8">
      <Skeleton className="h-8 w-80" />
      <Skeleton className="h-12 w-3/4" />
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-24 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-96 rounded-xl" />
    </div>
  );
}
