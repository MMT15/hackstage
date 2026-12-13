"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, Clapperboard, Hash, Loader2, Music2, RefreshCw, Sparkles, Timer, WifiOff, Wand2 } from "lucide-react";
import { AiLabel } from "@/components/ai-label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { BriefError, partialBrief, streamBrief } from "@/lib/brief-stream";
import type { Brief, Track, TrendSummary } from "@/lib/types";

export function BriefGenerator({
  trends,
  tracks,
  initialTrend,
}: {
  trends: TrendSummary[];
  tracks: Track[];
  initialTrend?: string;
}) {
  const [trendId, setTrendId] = useState<string | null>(
    trends.find((t) => t.id === initialTrend)?.id ?? trends[0]?.id ?? null,
  );
  const [trackId, setTrackId] = useState<string | null>(tracks[0]?.id ?? null);
  const [brief, setBrief] = useState<Brief | null>(null);
  const [streamText, setStreamText] = useState("");
  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const [error, setError] = useState<BriefError | null>(null);

  const trendItems = trends.map((t) => ({ value: t.id, label: `${t.name} · ${t.artist}` }));
  const trackItems = tracks.map((t) => ({ value: t.id, label: `${t.title} · ${t.artist}` }));

  async function generate(fresh = false) {
    if (!trendId || !trackId) return;
    setLoading(true);
    setError(null);
    setBrief(null);
    setStreamText("");
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      setBrief(
        await streamBrief({ trend_id: trendId, track_id: trackId }, setStreamText, { signal: ctrl.signal, fresh }),
      );
    } catch (e) {
      if (ctrl.signal.aborted) return;
      setError(e instanceof BriefError ? e : new BriefError(0, "Nu am putut genera brief-ul."));
    } finally {
      if (abortRef.current === ctrl) setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
      <Card className="h-fit lg:sticky lg:top-20">
        <CardHeader>
          <CardTitle>Ce combinăm</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Field label="Trendul">
            <Select items={trendItems} value={trendId} onValueChange={(v) => setTrendId(v as string | null)}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Alege un trend" />
              </SelectTrigger>
              <SelectContent>
                {trendItems.map((i) => (
                  <SelectItem key={i.value} value={i.value}>
                    {i.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Piesa din catalog">
            <Select items={trackItems} value={trackId} onValueChange={(v) => setTrackId(v as string | null)}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Alege o piesă" />
              </SelectTrigger>
              <SelectContent>
                {trackItems.map((i) => (
                  <SelectItem key={i.value} value={i.value}>
                    {i.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          {trackId && <TrackMeta track={tracks.find((t) => t.id === trackId)} />}
          <Button size="lg" onClick={() => generate()} disabled={!trendId || !trackId || loading} className="w-full">
            {loading ? <Loader2 className="animate-spin" /> : <Wand2 />}
            {loading ? "Se generează…" : "Generează brief-ul"}
          </Button>
          {brief && !loading && (
            <Button variant="outline" onClick={() => generate(true)} className="w-full">
              <RefreshCw />
              Regenerează (altă variantă)
            </Button>
          )}
        </CardContent>
      </Card>

      <div className="min-w-0">
        <AnimatePresence mode="wait">
          {loading && !streamText ? (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <BriefSkeleton />
            </motion.div>
          ) : loading ? (
            <motion.div key="brief" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <StreamingView text={streamText} />
            </motion.div>
          ) : error ? (
            <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <ErrorState error={error} onRetry={() => generate()} />
            </motion.div>
          ) : brief ? (
            <motion.div
              key="brief"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
            >
              <BriefView brief={brief} />
            </motion.div>
          ) : (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <EmptyState />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}

function TrackMeta({ track }: { track?: Track }) {
  if (!track) return null;
  return (
    <div className="flex flex-wrap gap-x-3 gap-y-1 rounded-lg bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
      {track.genre && <span>{track.genre}</span>}
      {track.bpm != null && <span>{track.bpm} BPM</span>}
      {track.mood && <span>{track.mood}</span>}
    </div>
  );
}

/** Textul vine ca JSON: îl afișăm deja structurat. Dacă nu e JSON, arătăm textul brut. */
function StreamingView({ text }: { text: string }) {
  const partial = partialBrief(text);
  if (Object.keys(partial).length === 0 && !text.trimStart().startsWith("{")) {
    return (
      <Card className="ring-chart-4/25">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-xl">Brief de conținut</CardTitle>
            <AiLabel />
          </div>
        </CardHeader>
        <CardContent>
          <p className="whitespace-pre-wrap text-muted-foreground">
            {text}
            <Caret />
          </p>
        </CardContent>
      </Card>
    );
  }
  return <BriefView brief={partial} streaming />;
}

function Caret() {
  return <span className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] animate-pulse bg-radar" />;
}

function Writing({ value, className }: { value?: string; className?: string }) {
  if (value == null) return <Skeleton className="h-5 w-3/4" />;
  return <p className={className}>{value}</p>;
}

function BriefView({ brief, streaming = false }: { brief: Partial<Brief>; streaming?: boolean }) {
  return (
    <Card className="ring-chart-4/25">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-xl">
            Brief de conținut
            {streaming && (
              <span className="flex items-center gap-1.5 font-mono text-[11px] font-normal text-radar">
                <span className="size-1.5 animate-pulse rounded-full bg-radar" />
                se scrie
              </span>
            )}
          </CardTitle>
          {(streaming || brief.generated_by_ai) && <AiLabel cached={brief.cached} />}
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <Section icon={<Sparkles />} title="Ideea video">
          <Writing value={brief.video_idea} className="text-lg leading-relaxed text-pretty" />
        </Section>

        <Section icon={<Timer />} title="Hook-ul (primele 3 secunde)">
          {brief.hook == null ? (
            <Skeleton className="h-10 w-full" />
          ) : (
            <p className="rounded-lg border-l-2 border-radar bg-radar/5 px-3 py-2 leading-relaxed">{brief.hook}</p>
          )}
        </Section>

        <Section icon={<Clapperboard />} title="Script, cadru cu cadru">
          {!brief.script?.length && <Skeleton className="h-24 w-full" />}
          <ol className="flex flex-col divide-y rounded-lg border empty:hidden">
            {brief.script?.map((beat, i) => (
              <li key={i} className="grid gap-1 p-3 sm:grid-cols-[72px_1fr_1fr] sm:gap-4">
                <span className="font-mono text-xs text-radar">{beat.time}</span>
                <span>{beat.shot}</span>
                <span className="text-muted-foreground">
                  {beat.on_screen_text ? `„${beat.on_screen_text}”` : <span className="opacity-50">fără text</span>}
                </span>
              </li>
            ))}
          </ol>
        </Section>

        <div className="grid gap-6 sm:grid-cols-2">
          <Section icon={<Music2 />} title="Cum folosim piesa">
            <Writing value={brief.sound_usage} className="text-muted-foreground" />
          </Section>
          <Section icon={<Timer />} title="De ce acum">
            <Writing value={brief.why_now} className="text-muted-foreground" />
          </Section>
        </div>

        <Section icon={<Hash />} title="Hashtag-uri">
          {!brief.hashtags?.length && <Skeleton className="h-6 w-1/2" />}
          <div className="flex flex-wrap gap-2 empty:hidden">
            {brief.hashtags?.map((h) => (
              <span key={h} className="rounded-full bg-muted px-2.5 py-1 font-mono text-xs">
                {h}
              </span>
            ))}
          </div>
        </Section>

        <Section icon={<AlertTriangle />} title="Riscuri">
          <Writing value={brief.risks} className="text-muted-foreground" />
        </Section>
      </CardContent>
    </Card>
  );
}

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground [&_svg]:size-3.5">
        {icon}
        {title}
      </h3>
      {children}
    </section>
  );
}

function ErrorState({ error, onRetry }: { error: BriefError; onRetry: () => void }) {
  const notFound = error.status === 404;
  return (
    <div className="grid min-h-80 place-items-center rounded-xl border border-destructive/30 bg-destructive/5 p-8 text-center">
      <div className="flex max-w-md flex-col items-center gap-3">
        {notFound ? <AlertTriangle className="size-6 text-destructive" /> : <WifiOff className="size-6 text-destructive" />}
        <p className="font-medium">
          {notFound ? "Nu găsim trendul sau piesa" : "AI-ul nu e disponibil acum"}
        </p>
        <p className="text-sm text-muted-foreground text-pretty">{error.message}</p>
        {!notFound && (
          <Button variant="outline" onClick={onRetry}>
            <RefreshCw />
            Încearcă din nou
          </Button>
        )}
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="grid min-h-80 place-items-center rounded-xl border border-dashed p-8 text-center">
      <div className="flex max-w-sm flex-col items-center gap-2">
        <Wand2 className="size-6 text-radar" />
        <p className="font-medium">Alege un trend și o piesă</p>
        <p className="text-sm text-muted-foreground">
          Primești ideea de video, hook-ul, scriptul cadru cu cadru și hashtag-urile, legate de semnalele trendului.
        </p>
      </div>
    </div>
  );
}

function BriefSkeleton() {
  return (
    <Card>
      <CardContent className="flex flex-col gap-4">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-8 w-2/3" />
      </CardContent>
    </Card>
  );
}
