import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, ExternalLink, FlaskConical, Wand2 } from "lucide-react";
import { AiLabel } from "@/components/ai-label";
import { FadeIn } from "@/components/fade-in";
import { ScoreRing } from "@/components/score-ring";
import { StatusBadge } from "@/components/status-badge";
import { TrendTimelineChart } from "@/components/trend-timeline-chart";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError, getTrend } from "@/lib/api";
import { BUCKET_LABEL, SOUND_KIND_LABEL, fmtCompact, fmtDate, fmtNumber, weekStart } from "@/lib/format";
import type { ExamplePost, Signal, Sound, TrendDetail } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function TrendPage({ params }: PageProps<"/trends/[id]">) {
  return (
    <Suspense fallback={<TrendSkeleton />}>
      <TrendContent params={params} />
    </Suspense>
  );
}

async function TrendContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let trend: TrendDetail;
  try {
    trend = await getTrend(id);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  }

  return (
    <div className="flex flex-col gap-8">
      <Link href="/" className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Înapoi la radar
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-6">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={trend.status} />
            {trend.platforms.map((p) => (
              <span key={p} className="font-mono text-[11px] uppercase text-muted-foreground">
                {p}
              </span>
            ))}
          </div>
          <h1 className="text-4xl font-semibold tracking-tight">{trend.name}</h1>
          <p className="text-muted-foreground">{trend.artist}</p>
          <div className="flex flex-wrap gap-2 pt-2">
            <Link href={`/brief?trend=${trend.id}`} className={buttonVariants()}>
              <Wand2 /> Generează un brief
            </Link>
            <Link href={`/backtest/${trend.id}`} className={buttonVariants({ variant: "outline" })}>
              <FlaskConical /> Vezi backtest-ul
            </Link>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-xs text-muted-foreground">Scor early maxim</div>
            <div className="text-xs text-muted-foreground">înainte de vârf</div>
          </div>
          <ScoreRing score={trend.early_score} size={96} />
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Fact label="Prima alertă" value={fmtDate(trend.alert_date)} accent="gold" />
        <Fact label="Vârful" value={fmtDate(trend.peak_date)} hint={trend.peak_source ?? undefined} />
        <Fact
          label="Avans față de vârf"
          value={trend.lead_time_days != null ? `${trend.lead_time_days} zile` : "—"}
          accent="radar"
        />
        <Fact
          label="Sunete urmărite"
          value={String(trend.sounds_count)}
          hint={trend.total_videos > 0 ? `${fmtCompact(trend.total_videos)} clipuri în total` : undefined}
        />
      </section>

      {trend.explanation && (
        <FadeIn>
          <Card className="ring-chart-4/25">
            <CardHeader>
              <CardTitle className="flex flex-wrap items-center gap-2">
                De ce crește <AiLabel />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="max-w-3xl leading-relaxed text-pretty">{trend.explanation}</p>
            </CardContent>
          </Card>
        </FadeIn>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Curba de adopție</CardTitle>
          <CardDescription>
            Clipuri virale pe săptămână (bare), scorul early și Google Trends (linii, scara 0–100 din dreapta).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TrendTimelineChart
            data={trend.timeline}
            alertWeek={weekStart(trend.alert_date)}
            peakWeek={weekStart(trend.peak_date)}
          />
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Signals signals={trend.signals} />
        <Sounds sounds={trend.sounds} />
      </div>

      <Posts posts={trend.example_posts} />
    </div>
  );
}

function Fact({
  label,
  value,
  hint,
  accent,
}: {
  label: string;
  value: string;
  hint?: string;
  accent?: "gold" | "radar";
}) {
  return (
    <Card size="sm">
      <CardContent className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span
          className={cn(
            "font-mono text-2xl font-semibold tabular-nums",
            accent === "gold" && "text-gold",
            accent === "radar" && "text-radar",
          )}
        >
          {value}
        </span>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </CardContent>
    </Card>
  );
}

function Signals({ signals }: { signals: Signal[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Semnalele care au declanșat alerta</CardTitle>
        <CardDescription>Ponderea fiecărui semnal în scorul early</CardDescription>
      </CardHeader>
      <CardContent>
        {signals.length === 0 ? (
          <Empty>Nu avem încă semnale pentru acest trend.</Empty>
        ) : (
          <ul className="flex flex-col gap-4">
            {[...signals]
              .sort((a, b) => b.weight - a.weight)
              .map((s) => (
                <li key={s.key} className="flex flex-col gap-1.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-medium">{s.label}</span>
                    <span className="shrink-0 font-mono text-xs text-muted-foreground">{fmtDate(s.date, false)}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">{s.value}</span>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-radar" style={{ width: `${Math.round(s.weight * 100)}%` }} />
                  </div>
                </li>
              ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function Sounds({ sounds }: { sounds: Sound[] }) {
  const sorted = [...sounds].sort((a, b) => b.videos - a.videos);
  const max = Math.max(1, ...sorted.map((s) => s.videos));
  return (
    <Card>
      <CardHeader>
        <CardTitle>Sunetele trendului</CardTitle>
        <CardDescription>Trendul e împărțit pe mai multe sunete; le urmărim împreună.</CardDescription>
      </CardHeader>
      <CardContent>
        {sorted.length === 0 ? (
          <Empty>Nu avem încă sunetele acestui trend.</Empty>
        ) : (
          <ul className="flex flex-col gap-3">
            {sorted.map((s) => (
              <li key={s.sound_id} className="flex flex-col gap-1">
                <div className="flex items-center justify-between gap-3">
                  <span className="truncate font-medium" title={s.title}>
                    {s.title}
                  </span>
                  <span className="shrink-0 font-mono text-sm tabular-nums">{fmtCompact(s.videos)}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span>{SOUND_KIND_LABEL[s.kind]}</span>
                  <span>· creat {fmtDate(s.created_date)}</span>
                  {s.is_early && (
                    <span className="rounded-full border border-gold/40 px-1.5 text-gold">înaintea oficialului</span>
                  )}
                </div>
                <div className="h-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn("h-full rounded-full", s.is_early ? "bg-gold" : "bg-chart-3")}
                    style={{ width: `${(s.videos / max) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function Posts({ posts }: { posts: ExamplePost[] }) {
  if (posts.length === 0) return null;
  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-medium">Primele clipuri care au prins</h2>
        <p className="text-sm text-muted-foreground">
          Fără username-uri: afișăm doar mărimea contului. Embed-ul vine direct de la TikTok.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((p) => (
          <Card key={p.post_id} size="sm">
            <CardContent className="flex flex-col gap-3">
              {/^\d+$/.test(p.post_id) ? (
                <iframe
                  src={`https://www.tiktok.com/player/v1/${p.post_id}?music_info=1&description=1`}
                  className="aspect-[9/16] w-full rounded-lg bg-muted"
                  allow="fullscreen"
                  loading="lazy"
                  title={`Clip TikTok din ${fmtDate(p.created_date)}`}
                />
              ) : (
                <div className="grid aspect-[9/16] w-full place-items-center rounded-lg bg-muted text-xs text-muted-foreground">
                  Embed TikTok (mock)
                </div>
              )}
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-lg font-semibold tabular-nums">{fmtNumber(p.views)} views</span>
                <span className="text-xs text-muted-foreground">{fmtDate(p.created_date, false)}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-radar">Cont cu {BUCKET_LABEL[p.creator_bucket]}</span>
                <a
                  href={p.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 text-muted-foreground hover:text-foreground"
                >
                  TikTok <ExternalLink className="size-3" />
                </a>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="text-sm text-muted-foreground">{children}</p>;
}

function TrendSkeleton() {
  return (
    <div className="flex flex-col gap-8">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-12 w-2/3" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-80 rounded-xl" />
    </div>
  );
}
