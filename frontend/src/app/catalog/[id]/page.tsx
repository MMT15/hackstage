import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { AiLabel } from "@/components/ai-label";
import { PlanGenerator } from "@/components/plan-generator";
import { AlertBadge, RadarStatusBadge, SpotifyBadge, YouTubeBadge } from "@/components/radar-badges";
import { RadarRhythmChart } from "@/components/radar-rhythm-chart";
import { StreamsChart } from "@/components/streams-chart";
import { ScoreRing } from "@/components/score-ring";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError, getCachedPlan, getRadarTrack } from "@/lib/api";
import { BUCKET_LABEL, SOUND_KIND_LABEL, fmtCompact, fmtDate, fmtNumber } from "@/lib/format";
import type { RadarDetail, SpotifyChart } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function RadarTrackPage({ params }: PageProps<"/catalog/[id]">) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let t: RadarDetail;
  try {
    t = await getRadarTrack(id);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  }
  const empty = t.status === "no_data";
  const plan = await getCachedPlan(t.track_id);

  return (
    <div className="flex flex-col gap-8">
      <Link href="/catalog" className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Înapoi la catalog
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-6">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <RadarStatusBadge status={t.status} />
            {t.alerts.map((a) => (
              <AlertBadge key={a.type} alert={a} />
            ))}
          </div>
          <h1 className="text-4xl font-semibold tracking-tight">{t.title}</h1>
          <p className="text-muted-foreground">
            {t.artist}
            {t.year ? ` · ${t.year}` : ""}
          </p>
          {t.data_as_of && <p className="text-xs text-muted-foreground">Date colectate pe {fmtDate(t.data_as_of)}</p>}
        </div>
        {!empty && (
          <div className="flex items-center gap-4">
            <div className="text-right text-xs text-muted-foreground">
              <div>Scor early</div>
              <div>ultimele 2 săptămâni</div>
            </div>
            <ScoreRing score={t.early_score} size={96} />
          </div>
        )}
      </header>

      {t.charts?.spotify_ro && <SpotifyPanel chart={t.charts.spotify_ro} />}
      {t.charts?.youtube_ro && (
        <Card className="ring-[#FF0033]/25">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle>YouTube România: topul săptămânal</CardTitle>
              <YouTubeBadge chart={t.charts.youtube_ro} />
            </div>
            <CardDescription>Sursa: kworb.net. Label verificat din linia ℗: {t.charts.youtube_ro.label}.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-4">
            <RecentStat label="Poziția" value={`#${t.charts.youtube_ro.pos} (${t.charts.youtube_ro.pos_change})`} />
            <RecentStat label="Vizualizări / săptămână" value={t.charts.youtube_ro.views} />
            <RecentStat
              label="Față de săptămâna trecută"
              value={t.charts.youtube_ro.growth_7d != null ? `${t.charts.youtube_ro.growth_7d >= 0 ? "+" : ""}${Math.round(t.charts.youtube_ro.growth_7d * 100)}%` : "—"}
              accent={(t.charts.youtube_ro.growth_7d ?? 0) >= 0.2}
            />
            <RecentStat label="Săptămâni în top · vârf" value={`${t.charts.youtube_ro.weeks ?? "—"} · #${t.charts.youtube_ro.peak ?? "—"}`} />
          </CardContent>
        </Card>
      )}

      {empty ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            {t.sounds_count > 0
              ? `Am găsit ${t.sounds_count === 1 ? "un sunet al piesei" : `${t.sounds_count} sunete ale piesei`}, dar clipurile nu au fost încă colectate. `
              : "Nu am găsit încă sunetele acestei piese pe TikTok. "}
            Se colectează cu{" "}
            <code className="font-mono text-xs">backend/pipeline/colecteaza_radar.py</code>.
          </CardContent>
        </Card>
      ) : (
        <>
          {t.explanation && (
            <Card>
              <CardHeader className="flex-row items-center justify-between">
                <CardTitle>Ce se întâmplă cu piesa</CardTitle>
                <AiLabel />
              </CardHeader>
              <CardContent>{t.explanation}</CardContent>
            </Card>
          )}

          {t.recent_window && (
            <Card className="ring-radar/30">
              <CardHeader>
                <CardTitle>Ultimele {t.recent_window.window_days} zile</CardTitle>
                <CardDescription>
                  Din cele mai noi {t.recent_window.searched} clipuri găsite la căutarea piesei pe TikTok, câte sunt din
                  ultimele {t.recent_window.window_days} zile și pe ce sunete. Căutarea nu întoarce toate clipurile, deci
                  comparăm doar oficial cu neoficial, în același eșantion.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-4">
                <RecentStat label="Clipuri noi găsite" value={t.recent_window.clips} />
                <RecentStat label="Pe sunetele oficiale" value={t.recent_window.official_clips} />
                <RecentStat
                  label="Pe sunete neoficiale"
                  value={t.recent_window.unofficial_clips}
                  accent={t.recent_window.unofficial_clips > t.recent_window.official_clips}
                />
                <RecentStat
                  label="Cu descriere în română"
                  value={t.recent_window.ro_share != null ? `${Math.round(t.recent_window.ro_share * 100)}%` : "—"}
                />
              </CardContent>
            </Card>
          )}

          {t.timeline.some((w) => w.clips > 0) ? (
            <Card>
              <CardHeader>
                <CardTitle>Istoric: clipuri pe săptămână față de ritmul normal</CardTitle>
                <CardDescription>
                  Din eșantionul celor mai populare clipuri (puține recente). Modelul învață din săptămânile anterioare
                  câte clipuri sunt normale (linia).
                  {t.anomaly_z != null && (
                    <>
                      {" "}Abaterea folosită la alerte:{" "}
                      <span className="font-mono text-foreground">z = {t.anomaly_z.toFixed(1)}</span>
                    </>
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RadarRhythmChart data={t.timeline} />
              </CardContent>
            </Card>
          ) : (
            // Fără clipuri în istoric, un grafic gol ar arăta ca o eroare: spunem direct ce lipsește.
            <p className="rounded-xl border border-dashed border-border px-5 py-4 text-sm text-muted-foreground">
              Istoricul TikTok pe săptămâni nu are încă clipuri pentru această piesă, în eșantionul colectat. Alerta
              vine din sursele de mai sus.
            </p>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Dovezile</CardTitle>
                <CardDescription>De ce a apărut (sau nu) alerta</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {t.signals.length === 0 && <p className="text-sm text-muted-foreground">Niciun semnal neobișnuit.</p>}
                {t.signals.map((s) => (
                  <div key={s.key} className="rounded-lg bg-muted/50 p-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-medium">{s.label}</span>
                      <span className="text-xs text-muted-foreground">{fmtDate(s.date)}</span>
                    </div>
                    <p className="font-mono text-sm text-radar">{s.value}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Sunetele piesei</CardTitle>
                <CardDescription>Oficiale și neoficiale; „recente” = ultimele 2 săptămâni, din eșantion</CardDescription>
              </CardHeader>
              <CardContent>
                <table className="w-full text-sm">
                  <thead className="text-left text-xs text-muted-foreground">
                    <tr>
                      <th className="pb-2 font-normal">Sunet</th>
                      <th className="pb-2 text-right font-normal">Total</th>
                      <th className="pb-2 text-right font-normal">Recente</th>
                    </tr>
                  </thead>
                  <tbody>
                    {t.sounds.map((s) => (
                      <tr key={s.sound_id} className="border-t">
                        <td className="py-2 pr-2">
                          <div className="font-medium">{s.title}</div>
                          <div className="text-xs text-muted-foreground">
                            <span className={cn(s.is_official ? "text-radar" : "text-gold")}>
                              {s.is_official ? "Oficial" : "Neoficial"}
                            </span>{" "}
                            {s.kind !== "official" && ` · ${SOUND_KIND_LABEL[s.kind]}`} · {s.author}
                            {s.created_date && ` · din ${fmtDate(s.created_date)}`}
                          </div>
                        </td>
                        <td className="py-2 text-right font-mono tabular-nums">{s.videos != null ? fmtCompact(s.videos) : "—"}</td>
                        <td className="py-2 text-right font-mono tabular-nums">{s.recent_clips}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </div>

          {t.example_posts.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Clipuri recente</CardTitle>
                <CardDescription>Fără username-uri (GDPR); TikTok afișează autorul în pagina lui</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {t.example_posts.map((p) => (
                  <a
                    key={p.post_id}
                    href={p.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-lg border p-3 text-sm hover:border-radar/40"
                  >
                    <span>
                      <span className="font-mono">{fmtNumber(p.views)}</span> views
                      <span className="block text-xs text-muted-foreground">
                        {fmtDate(p.created_date)} · {BUCKET_LABEL[p.creator_bucket as keyof typeof BUCKET_LABEL] ?? "—"}
                      </span>
                    </span>
                    <ExternalLink className="size-4 text-muted-foreground" />
                  </a>
                ))}
              </CardContent>
            </Card>
          )}
        </>
      )}

      <PlanGenerator trackId={t.track_id} disabled={empty} initialPlan={plan} />
    </div>
  );
}

function RecentStat({ label, value, accent }: { label: string; value: number | string | null; accent?: boolean }) {
  return (
    <div className="rounded-lg bg-muted/50 p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className={cn("font-mono text-2xl font-semibold tabular-nums", accent && "text-gold")}>
        {value == null ? "—" : typeof value === "number" ? value.toLocaleString("ro-RO") : value}
      </div>
    </div>
  );
}

function SpotifyPanel({ chart }: { chart: SpotifyChart }) {
  const g = chart.growth_7d;
  return (
    <Card className="ring-[#1DB954]/30">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>Spotify România: topul zilnic</CardTitle>
          <SpotifyBadge chart={chart} />
        </div>
        <CardDescription>
          Sursa: kworb.net (topul zilnic Spotify România). Label verificat din linia ℗ a albumului: {chart.label}.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-4">
        <RecentStat label="Poziția azi" value={`#${chart.pos} (${chart.pos_change})`} />
        <RecentStat label="Streamuri în 7 zile" value={chart.streams_7d} />
        <RecentStat label="Față de săptămâna trecută" value={g != null ? `${g >= 0 ? "+" : ""}${Math.round(g * 100)}%` : "—"} accent={(g ?? 0) >= 0.2} />
        <RecentStat label="Zile în top · vârf" value={`${chart.days ?? "—"} · #${chart.peak ?? "—"}`} />
        </div>
        {chart.history_daily && chart.history_daily.length > 2 && (
          <div>
            <p className="mb-1 text-xs text-muted-foreground">Streamuri pe zi în România, ultima lună</p>
            <StreamsChart data={chart.history_daily} />
          </div>
        )}
        {chart.history_weekly && chart.history_weekly.length > 2 && (
          <div>
            <p className="mb-1 text-xs text-muted-foreground">Streamuri pe săptămână în România, de la intrarea în top</p>
            <StreamsChart data={chart.history_weekly} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
