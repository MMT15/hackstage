import Link from "next/link";
import { Suspense } from "react";
import { AiLabel } from "@/components/ai-label";
import { PrintButton } from "@/components/print-button";
import { AlertBadge, SpotifyBadge } from "@/components/radar-badges";
import { Skeleton } from "@/components/ui/skeleton";
import { getCachedPlan, getRadar, getRadarTrack } from "@/lib/api";
import { fmtDate } from "@/lib/format";

export const metadata = { title: "Raportul săptămânii · Trend Radar" };

export default function ReportPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
      <Report />
    </Suspense>
  );
}

const WHO = { label: "Label", artist: "Artist", marketing: "Marketing" } as const;

async function Report() {
  const all = await getRadar();
  const alerted = all.filter((t) => t.alerts.length > 0);
  const watch = all.filter((t) => t.status === "watch");
  const details = await Promise.all(
    alerted.map(async (t) => ({ t: await getRadarTrack(t.track_id), plan: await getCachedPlan(t.track_id) })),
  );
  const asOf = all.find((t) => t.data_as_of)?.data_as_of ?? null;

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-8 print:max-w-none">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-radar">Raportul săptămânii</p>
          <h1 className="text-3xl font-semibold tracking-tight">Ce facem săptămâna asta cu catalogul</h1>
          <p className="text-sm text-muted-foreground">
            {asOf ? `Date colectate pe ${fmtDate(asOf)}` : "Date necolectate"} · {all.length} piese Global Records urmărite ·{" "}
            {alerted.length} cu alertă · {watch.length} de urmărit
          </p>
        </div>
        <PrintButton />
      </header>

      {alerted.length === 0 && (
        <p className="rounded-xl border p-6 text-muted-foreground">
          Nicio alertă acum. Radarul nu „inventează” trenduri: când oamenii reali fac ceva cu o piesă, apare aici.
        </p>
      )}

      {details.map(({ t, plan }) => (
        <section key={t.track_id} className="flex flex-col gap-3 rounded-xl border p-5 break-inside-avoid">
          <div className="flex flex-wrap items-center gap-2">
            {t.alerts.map((a) => (
              <AlertBadge key={a.type} alert={a} />
            ))}
            {t.charts?.spotify_ro && <SpotifyBadge chart={t.charts.spotify_ro} />}
          </div>
          <h2 className="text-xl font-semibold">
            <Link href={`/catalog/${t.track_id}`} className="hover:text-radar">
              {t.title}
            </Link>{" "}
            <span className="font-normal text-muted-foreground">· {t.artist}</span>
          </h2>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {t.signals.slice(0, 4).map((s) => (
              <li key={s.key}>
                <span className="text-muted-foreground">{s.label}:</span> <span className="font-mono">{s.value}</span>
              </li>
            ))}
          </ul>
          {plan ? (
            <div className="flex flex-col gap-2 rounded-lg bg-muted/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium">{plan.headline}</p>
                <AiLabel cached={plan.cached} />
              </div>
              <ol className="list-decimal space-y-1 pl-5 text-sm">
                {plan.actions.map((a, i) => (
                  <li key={i}>
                    <strong>{WHO[a.who] ?? a.who}:</strong> {a.what} <span className="text-gold">({a.when})</span>
                  </li>
                ))}
              </ol>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Planul nu e generat încă:{" "}
              <Link href={`/catalog/${t.track_id}`} className="text-radar underline">
                generează-l din pagina piesei
              </Link>
              .
            </p>
          )}
        </section>
      ))}

      {watch.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-medium">De urmărit (sub prag)</h2>
          <ul className="flex flex-col gap-1 text-sm">
            {watch.map((t) => (
              <li key={t.track_id}>
                <Link href={`/catalog/${t.track_id}`} className="hover:text-radar">
                  {t.title}
                </Link>{" "}
                <span className="text-muted-foreground">· {t.artist}</span>
                {t.charts?.spotify_ro && <SpotifyBadge chart={t.charts.spotify_ro} className="ml-2" />}
              </li>
            ))}
          </ul>
        </section>
      )}

      <footer className="text-xs text-muted-foreground">
        Surse: TikTok (Apify), topul zilnic Spotify România (kworb.net), label verificat din linia ℗ (iTunes). Planurile sunt
        generate cu AI și etichetate; decizia rămâne la echipa label-ului.
      </footer>
    </article>
  );
}
