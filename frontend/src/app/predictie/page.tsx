import type { Metadata } from "next";
import { Suspense } from "react";
import { PredictionReplay, type ReplayItem } from "@/components/prediction-replay";
import { Skeleton } from "@/components/ui/skeleton";
import { getBacktest, getControls, getTrends } from "@/lib/api";

export const metadata: Metadata = {
  title: "Predicție în timp real · Trend Radar",
};

export default function PredictiePage({ searchParams }: PageProps<"/predictie">) {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-radar">Predicție, săptămână cu săptămână</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Ce ar fi văzut radarul atunci.</h1>
        <p className="max-w-2xl text-muted-foreground text-pretty">
          Rulăm radarul pe date reale din 2025, ca și cum am fi fost în acel moment: fără să știm ce urmează. Vedem
          când dă alerta și apoi ce s-a întâmplat de fapt.
        </p>
      </div>
      <Suspense fallback={<Skeleton className="h-[28rem] rounded-xl" />}>
        <ReplayLoader searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function ReplayLoader({ searchParams }: { searchParams: PageProps<"/predictie">["searchParams"] }) {
  const [{ melodie }, trends, controls] = await Promise.all([searchParams, getTrends(), getControls()]);
  // Pe mock lipsesc unele backtest-uri: le sărim, nu stricăm pagina.
  const backtests = await Promise.allSettled(trends.map((t) => getBacktest(t.id)));

  const items: ReplayItem[] = [];
  trends.forEach((t, i) => {
    const r = backtests[i];
    if (r.status !== "fulfilled") return;
    const bt = r.value;
    items.push({
      id: t.id,
      name: t.name,
      artist: t.artist,
      kind: "trend",
      threshold: bt.threshold,
      series: bt.series.map((p) => ({ week: p.week, early_score: p.early_score, google_trends: p.google_trends })),
      alertDate: bt.alert_date,
      peakDate: bt.peak_date,
      peakSource: bt.peak_source,
      leadDays: bt.lead_time_days,
    });
  });
  for (const c of controls) {
    items.push({
      id: c.id,
      name: c.name,
      artist: "Grup de control · sunet care n-a explodat",
      kind: "control",
      threshold: c.threshold,
      series: (c.timeline ?? []).map((p) => ({
        week: p.week,
        early_score: p.early_score,
        google_trends: p.google_trends ?? null,
      })),
      alertDate: c.alert,
      peakDate: null,
      peakSource: null,
      leadDays: null,
      maxScore: c.max_early_score,
      totalVideos: c.sound_total_videos,
    });
  }

  if (items.length === 0) {
    return <p className="text-muted-foreground">Nu avem date pentru replay.</p>;
  }
  return <PredictionReplay items={items} initialId={typeof melodie === "string" ? melodie : undefined} />;
}
