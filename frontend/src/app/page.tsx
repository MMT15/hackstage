import { Suspense } from "react";
import { FadeIn } from "@/components/fade-in";
import { RadarSweep } from "@/components/radar-sweep";
import { TrendCard } from "@/components/trend-card";
import { Skeleton } from "@/components/ui/skeleton";
import { getTrends } from "@/lib/api";
import type { TrendSummary } from "@/lib/types";

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  const trends = await getTrends();
  // Fără medie: pe 3 cazuri nu spune mare lucru. Arătăm fiecare avans, de la cel mai mare.
  const leads = trends
    .filter((t): t is TrendSummary & { lead_time_days: number } => t.lead_time_days != null)
    .sort((a, b) => b.lead_time_days - a.lead_time_days);
  const golden = trends.filter((t) => t.status === "golden_window").length;

  return (
    <div className="flex flex-col gap-10">
      <section className="grid items-center gap-8 md:grid-cols-[1fr_280px]">
        <div className="flex flex-col gap-5">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-radar">Radar de trenduri timpurii</p>
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Prinde sunetul înainte să explodeze.
          </h1>
          <p className="max-w-xl text-muted-foreground text-pretty">
            Urmărim accelerația pe TikTok, nu volumul: creatori mici cu milioane de views, sunete vechi
            redescoperite și clipuri virale care se înmulțesc de la o săptămână la alta.
          </p>
          <dl className="flex flex-wrap gap-8 pt-2">
            <Kpi label="Trenduri urmărite" value={String(trends.length)} />
            <div>
              <dt className="text-xs text-muted-foreground">Alertă înainte de vârf</dt>
              <dd className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
                {leads.length ? (
                  leads.map((t) => (
                    <span key={t.id} className="flex items-baseline gap-1.5">
                      <span className="font-mono text-3xl font-semibold tabular-nums text-radar">
                        {t.lead_time_days}
                      </span>
                      <span className="text-xs text-muted-foreground">zile · {t.name}</span>
                    </span>
                  ))
                ) : (
                  <span className="font-mono text-3xl font-semibold">—</span>
                )}
              </dd>
            </div>
            <Kpi label="În fereastra de aur" value={String(golden)} />
          </dl>
        </div>
        <RadarSweep className="mx-auto w-56 md:w-full" blips={blipsFor(trends)} />
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-medium">Trenduri, după scorul early</h2>
          <span className="text-xs text-muted-foreground">Scorul maxim atins înainte de vârf</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {trends.map((t, i) => (
            <FadeIn key={t.id} index={i}>
              <TrendCard trend={t} />
            </FadeIn>
          ))}
        </div>
      </section>
    </div>
  );
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-mono text-3xl font-semibold tabular-nums">{value}</dd>
    </div>
  );
}

/** Scor mare → aproape de centru. Unghiul e fix pe index, ca poziția să fie stabilă. */
function blipsFor(trends: TrendSummary[]) {
  return trends.map((t, i) => {
    const angle = (i * 137.5 * Math.PI) / 180;
    const dist = 8 + (100 - t.early_score) * 0.35;
    return {
      x: 50 + Math.cos(angle) * dist,
      y: 50 + Math.sin(angle) * dist,
      hot: t.status === "golden_window",
    };
  });
}

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-4">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-12 w-3/4" />
        <Skeleton className="h-5 w-1/2" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-64 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
