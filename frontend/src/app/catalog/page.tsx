import { Suspense } from "react";
import Link from "next/link";
import { ALERT_META, AlertBadge } from "@/components/radar-badges";
import { CatalogGrid } from "@/components/catalog-grid";
import { WhyItMatters } from "@/components/why-it-matters";
import { Skeleton } from "@/components/ui/skeleton";
import { getRadar } from "@/lib/api";
import { fmtDate } from "@/lib/format";
import type { AlertType } from "@/lib/types";

export const metadata = { title: "Catalogul vostru · Trend Radar" };

export default function CatalogPage() {
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <Catalog />
    </Suspense>
  );
}

async function Catalog() {
  const tracks = await getRadar();
  const asOf = tracks.find((t) => t.data_as_of)?.data_as_of ?? null;
  const withData = tracks.filter((t) => t.status !== "no_data").length;
  const charting = tracks
    .filter((t) => t.charts?.spotify_ro)
    .sort((a, b) => a.charts!.spotify_ro!.pos - b.charts!.spotify_ro!.pos);
  const onYoutube = tracks.filter((t) => t.charts?.youtube_ro).length;
  const count = (type: AlertType) => tracks.filter((t) => t.alerts.some((a) => a.type === type)).length;

  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-5">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-radar">Radarul catalogului</p>
        <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Care dintre piesele voastre a început deja să fie un trend.
        </h1>
        <p className="max-w-2xl text-muted-foreground text-pretty">
          Urmărim doar piese Global Records, cu toate sunetele lor de pe TikTok: oficiale, sped up, remixuri și
          „original sound” urcate de fani. Nu facem presupuneri despre gusturi: semnalăm când ascultătorii reali folosesc deja o piesă,
          cu dovezile în față. Decizia rămâne la voi.
        </p>
        <dl className="flex flex-wrap gap-8 pt-2">
          <Kpi label="Piese urmărite" value={`${withData}/${tracks.length}`} />
          <Kpi label="În topul Spotify RO" value={String(charting.length)} />
          <Kpi label="În topul YouTube RO" value={String(onYoutube)} />
          {(["A", "B", "C"] as const).map((t) => (
            <Kpi key={t} label={`${ALERT_META[t].icon} ${t} · ${ALERT_META[t].short}`} value={String(count(t))} />
          ))}
        </dl>
        <p className="text-xs text-muted-foreground">
          {asOf ? `Date colectate pe ${fmtDate(asOf)}. Nu sunt live: le colectăm înainte de demo.` : "Datele nu au fost încă colectate."}{" "}
          Publicul din România e aproximat prin clipurile cu descriere în română (TikTok nu dă țara clipului). Eșantion: cele mai populare 100 de clipuri pe sunet, nu toate clipurile; clipurile foarte noi apar rar în el, deci „Liniște” înseamnă „niciun semnal în eșantion”, nu „sigur nimic”.
        </p>
      </section>

      <WhyItMatters compact />

      {charting.length > 0 && (
        <section className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-lg font-medium">Ce urcă acum în România: Spotify, topul zilnic</h2>
            <span className="text-xs text-muted-foreground">Label verificat automat din linia ℗ (iTunes)</span>
          </div>
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-left text-xs text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-normal">Poz.</th>
                  <th className="px-3 py-2 font-normal">Piesa</th>
                  <th className="px-3 py-2 text-right font-normal">Streamuri 7 zile</th>
                  <th className="px-3 py-2 text-right font-normal">vs. săpt. trecută</th>
                  <th className="px-3 py-2 font-normal">Alertă</th>
                </tr>
              </thead>
              <tbody>
                {charting.map((t) => {
                  const c = t.charts!.spotify_ro!;
                  return (
                    <tr key={t.track_id} className="border-t">
                      <td className="px-3 py-2 font-mono tabular-nums">
                        #{c.pos} <span className="text-xs text-muted-foreground">{c.pos_change}</span>
                      </td>
                      <td className="px-3 py-2">
                        <Link href={`/catalog/${t.track_id}`} className="font-medium hover:text-radar">
                          {t.title}
                        </Link>
                        <span className="text-muted-foreground"> · {t.artist}</span>
                      </td>
                      <td className="px-3 py-2 text-right font-mono tabular-nums">{c.streams_7d?.toLocaleString("ro-RO") ?? "—"}</td>
                      <td
                        className={`px-3 py-2 text-right font-mono tabular-nums ${(c.growth_7d ?? 0) >= 0.2 ? "text-gold" : (c.growth_7d ?? 0) < 0 ? "text-muted-foreground" : ""}`}
                      >
                        {c.growth_7d != null ? `${c.growth_7d >= 0 ? "+" : ""}${Math.round(c.growth_7d * 100)}%` : "—"}
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex flex-wrap gap-1">
                          {t.alerts.map((a) => (
                            <AlertBadge key={a.type} alert={a} />
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <CatalogGrid tracks={tracks} />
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

function CatalogSkeleton() {
  return (
    <div className="flex flex-col gap-10">
      <Skeleton className="h-12 w-3/4" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-64 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
