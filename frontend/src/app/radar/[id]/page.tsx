// Pagina unei piese din radar (D19): de ce e pe radar, cu dovezile, și planul de acțiune.

import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { AiLabel } from "@/components/ai-label";
import { PlanPanel } from "@/components/radar/plan-panel";
import { Seismograph } from "@/components/radar/seismograph";
import { StreamsChart } from "@/components/streams-chart";
import { getCatalog, getRadarTrackOrExample } from "@/lib/api";
import { ALERT_META, STATUS_TEXT, accentOf } from "@/lib/alerts";
import { BUCKET_LABEL, SOUND_KIND_LABEL, fmtCompact, fmtDate } from "@/lib/format";
import type { ExamplePost, RadarDetail, RadarSound, Signal, Track } from "@/lib/types";

export default function RadarTrackPage({ params }: PageProps<"/radar/[id]">) {
  return (
    <Suspense fallback={<TrackSkeleton />}>
      <TrackContent params={params} />
    </Suspense>
  );
}

async function TrackContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [catalog, { detail, exemplu }] = await Promise.all([
    getCatalog().catch(() => [] as Track[]),
    getRadarTrackOrExample(id),
  ]);
  const track = catalog.find((t) => t.id === id);
  if (!detail && !track) notFound();

  return (
    <article className="flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <BackLink />
        <Link href={`/catalog/${id}`} className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
          Toate datele piesei: Spotify, YouTube, TikTok →
        </Link>
      </div>
      {detail ? <WithData d={detail} exemplu={exemplu} /> : <NoData track={track!} />}
    </article>
  );
}

function BackLink() {
  return (
    <Link
      href="/#catalog"
      className="group flex w-fit items-center gap-2 rounded-full py-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
    >
      <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" /> Catalogul
    </Link>
  );
}

function WithData({ d, exemplu }: { d: RadarDetail; exemplu: boolean }) {
  const accent = accentOf(d);
  const official = d.sounds.filter((s) => s.is_official);
  // Alertele din topuri (Spotify / YouTube) n-au seismograf TikTok: arătăm atunci streamurile Spotify, cu același ritm normal.
  const hasTiktok = d.timeline.some((w) => w.clips > 0);
  const streams = d.charts?.spotify_ro?.history_daily ?? [];
  return (
    <>
      {exemplu && (
        <p className="mt-6 w-fit rounded-full bg-gold/10 px-4 py-2 text-sm text-gold ring-1 ring-gold/30">
          Date de exemplu, inventate: radarul nu are încă date reale pentru piesa asta.
        </p>
      )}

      {/* Antetul: piesa și verdictul radarului */}
      <header className="pt-10 pb-12">
        <div className="flex flex-wrap items-center gap-2">
          {d.alerts.length ? (
            d.alerts.map((a) => (
              <span key={a.type} className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm ring-1 ${ALERT_META[a.type].chip}`}>
                <span className="display text-base leading-none">{a.type}</span>
                {a.label}
                <span className="whitespace-nowrap opacity-70">din {fmtDate(a.date, false)}</span>
              </span>
            ))
          ) : (
            <span className="rounded-full px-3 py-1 text-sm text-muted-foreground ring-1 ring-border">{STATUS_TEXT[d.status]}</span>
          )}
        </div>
        <h1 className="display hero-stretch mt-6 max-w-5xl text-[clamp(2.8rem,8vw,7rem)] text-balance">{d.title}</h1>
        <p className="mt-4 text-xl text-muted-foreground">
          {d.artist}
          {d.year ? `, ${d.year}` : ""}
        </p>

        <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-border pt-8 sm:grid-cols-3 lg:grid-cols-5">
          <Fact label="Ultima săptămână" value={d.anomaly_z != null ? `${fmtZ(d.anomaly_z)}σ` : "—"} hint="abaterea de la ritmul normal" accent={d.alerts.length ? accent : undefined} />
          <Fact label="Scor early" value={d.early_score != null ? String(d.early_score) : "—"} hint="din 100" />
          <Fact label="Sunete urmărite" value={String(d.sounds_count)} hint={official.length === 1 ? "1 oficial" : `${official.length} oficiale`} />
          <Fact label="Clipuri pe toate sunetele" value={fmtCompact(d.total_videos)} />
          <Fact
            label="Pe sunete neoficiale"
            value={d.unofficial_share != null ? `${Math.round(d.unofficial_share * 100)}%` : "—"}
            hint="din toate clipurile"
          />
        </dl>
      </header>

      {/* Seismograful: elementul principal al paginii */}
      <section aria-labelledby="ritm" className="seis-surface relative -mx-4 rounded-none border-y border-border px-4 py-8 sm:mx-0 sm:rounded-[2rem] sm:border sm:p-8">
        {!hasTiktok && streams.length > 2 ? (
          <>
            <h2 id="ritm" className="text-2xl font-semibold tracking-tight">Streamuri pe zi în România (Spotify)</h2>
            <p className="mt-1 text-muted-foreground">
              Linia verde: streamurile zilnice. Linia punctată: ritmul normal învățat din zilele anterioare.
            </p>
            <div className="mt-6">
              <StreamsChart data={streams} />
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Sursa: topul zilnic Spotify România (kworb.net), date colectate pe {fmtDate(d.data_as_of)}. Pe TikTok nu avem încă
              clipuri recente pentru piesa asta.
            </p>
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 id="ritm" className="text-2xl font-semibold tracking-tight">Clipuri noi pe săptămână</h2>
                <p className="mt-1 text-muted-foreground">Linia plină: ce s-a întâmplat. Linia punctată: ritmul normal învățat de model.</p>
              </div>
              <Legend accent={accent} />
            </div>
            <div className="mt-6">
              <Seismograph data={d.timeline} accent={accent} />
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Date colectate pe {fmtDate(d.data_as_of)}, din eșantionul de clipuri TikTok al fiecărui sunet. Nu sunt live.
            </p>
          </>
        )}
      </section>

      {d.explanation && (
        <Section title="Ce se întâmplă">
          <AiLabel />
          <p className="mt-4 max-w-3xl text-xl leading-relaxed text-pretty">{d.explanation}</p>
        </Section>
      )}

      {d.signals.length > 0 && (
        <Section title="Dovezile">
          <Signals signals={d.signals} />
        </Section>
      )}

      <Section title="Sunetele piesei" note="Clipurile din ultimele două săptămâni, pe fiecare sunet.">
        <Sounds sounds={d.sounds} accent={accent} />
      </Section>

      {d.example_posts.length > 0 && (
        <Section title="Clipuri de verificat" note="Fără numele creatorilor (GDPR).">
          <Posts posts={d.example_posts} />
        </Section>
      )}

      <section id="plan" className="pt-20">
        <PlanPanel trackId={d.track_id} title={d.title} />
      </section>
    </>
  );
}

function NoData({ track }: { track: Track }) {
  return (
    <header className="pt-10">
      <h1 className="display hero-stretch max-w-5xl text-[clamp(2.8rem,8vw,7rem)] text-balance">{track.title}</h1>
      <p className="mt-4 text-xl text-muted-foreground">
        {track.artist}
        {track.year ? `, ${track.year}` : ""}
      </p>
      <div className="mt-14 max-w-2xl rounded-[2rem] border border-dashed border-border p-8">
        <div className="flex items-center gap-3">
          <span className="relative flex size-2.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-muted-foreground opacity-50" />
            <span className="relative inline-flex size-2.5 rounded-full bg-muted-foreground" />
          </span>
          <h2 className="text-xl font-medium">Radarul strânge încă sunetele piesei</h2>
        </div>
        <p className="mt-3 text-muted-foreground text-pretty">
          Căutăm pe TikTok toate sunetele ei, oficiale și urcate de fani, apoi învățăm ritmul ei normal. Pagina se umple
          după următoarea colectare.
        </p>
        <Link href="/#catalog" className="mt-6 inline-flex rounded-full border border-border px-5 py-2.5 text-sm hover:bg-foreground/5">
          Alege altă piesă
        </Link>
      </div>
    </header>
  );
}

function Fact({ label, value, hint, accent }: { label: string; value: string; hint?: string; accent?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="display text-[clamp(1.9rem,3.4vw,2.6rem)] tabular-nums" style={accent ? { color: accent } : undefined}>
        {value}
      </dd>
      {hint && <dd className="text-sm text-muted-foreground">{hint}</dd>}
    </div>
  );
}

function Legend({ accent }: { accent: string }) {
  return (
    <div className="flex flex-wrap items-center gap-5 text-sm text-muted-foreground">
      <span className="flex items-center gap-2">
        <span className="h-0.5 w-6 rounded-full" style={{ background: accent }} /> clipuri noi
      </span>
      <span className="flex items-center gap-2">
        <span className="w-6 border-t-[1.5px] border-dashed border-foreground/50" /> ritm normal
      </span>
      <span className="flex items-center gap-2">
        <span className="size-3 rounded-sm opacity-70" style={{ background: accent }} /> peste normal
      </span>
    </div>
  );
}

function Section({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-6 border-t border-border/70 pt-10 mt-20 lg:grid-cols-[15rem_1fr] lg:gap-12">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
        {note && <p className="mt-2 text-sm text-muted-foreground">{note}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

function Sounds({ sounds, accent }: { sounds: RadarSound[]; accent: string }) {
  const sorted = [...sounds].sort((a, b) => b.recent_clips - a.recent_clips);
  const total = sorted.reduce((s, x) => s + x.recent_clips, 0) || 1;
  const max = Math.max(1, ...sorted.map((s) => s.recent_clips));
  const offShare = sorted.filter((s) => !s.is_official).reduce((s, x) => s + x.recent_clips, 0) / total;

  return (
    <div className="flex flex-col gap-8">
      {/* banda: cât din clipurile recente merg pe oficial vs. neoficial */}
      <div>
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-foreground/5">
          {sorted.map((s) => (
            <span
              key={s.sound_id}
              title={`${s.title}: ${s.recent_clips} clipuri`}
              className="h-full border-r-2 border-background last:border-r-0"
              style={{
                width: `${(s.recent_clips / total) * 100}%`,
                background: s.is_official ? "var(--foreground)" : accent,
                opacity: s.is_official ? 0.85 : 0.5 + 0.5 * (s.recent_clips / max),
              }}
            />
          ))}
        </div>
        <p className="mt-3 text-muted-foreground">
          <span className="text-foreground">{Math.round(offShare * 100)}%</span> din clipurile recente sunt pe sunete
          urcate de fani sau remixuri, nu pe cel oficial.
        </p>
      </div>

      <ul className="flex flex-col">
        {sorted.map((s) => (
          <li key={s.sound_id} className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 border-b border-border/70 py-4 last:border-b-0">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="truncate font-medium">{s.title}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ring-1 ${
                    s.is_official ? "text-foreground ring-foreground/25" : "text-muted-foreground ring-border"
                  }`}
                >
                  {s.is_official ? "oficial" : SOUND_KIND_LABEL[s.kind].toLowerCase()}
                </span>
              </div>
              <div className="mt-1 text-sm text-muted-foreground">
                {s.author}, urcat pe {fmtDate(s.created_date)}, {s.videos != null ? fmtCompact(s.videos) : "—"} clipuri în total
              </div>
            </div>
            <div className="flex w-28 flex-col items-end gap-1.5 sm:w-40">
              <span className="text-lg font-semibold tabular-nums">{s.recent_clips}</span>
              <span className="h-1 w-full overflow-hidden rounded-full bg-foreground/5">
                <span
                  className="block h-full rounded-full"
                  style={{ width: `${(s.recent_clips / max) * 100}%`, background: s.is_official ? "var(--foreground)" : accent }}
                />
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Signals({ signals }: { signals: Signal[] }) {
  return (
    <ul className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 sm:[&>li:last-child:nth-child(odd)]:col-span-2">
      {signals.map((s) => (
        <li key={s.key} className="flex flex-col gap-2 bg-background p-5">
          <span className="text-muted-foreground">{s.label}</span>
          <span className="text-xl font-medium text-pretty">{s.value}</span>
          <span className="text-sm text-muted-foreground">din {fmtDate(s.date)}</span>
        </li>
      ))}
    </ul>
  );
}

function Posts({ posts }: { posts: ExamplePost[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-3">
      {posts.map((p) => (
        <li key={p.post_id}>
          <a
            href={p.url}
            target="_blank"
            rel="noreferrer"
            className="group flex h-full flex-col justify-between gap-6 rounded-2xl border border-border p-5 transition-colors hover:border-foreground/30 hover:bg-foreground/[0.03]"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="display text-3xl tabular-nums">{fmtCompact(p.views)}</span>
              <ArrowUpRight className="size-5 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
            </div>
            <div className="text-sm text-muted-foreground">
              <div>vizualizări, creator cu {BUCKET_LABEL[p.creator_bucket]}</div>
              <div>postat pe {fmtDate(p.created_date)}</div>
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}

function fmtZ(z: number) {
  return `${z > 0 ? "+" : ""}${z.toLocaleString("ro-RO", { maximumFractionDigits: 1 })}`;
}

function TrackSkeleton() {
  return (
    <div className="flex flex-col gap-6 pt-14">
      <div className="h-8 w-64 animate-pulse rounded-full bg-foreground/5" />
      <div className="h-28 max-w-3xl animate-pulse rounded-3xl bg-foreground/5" />
      <div className="h-96 animate-pulse rounded-[2rem] bg-foreground/5" />
    </div>
  );
}
