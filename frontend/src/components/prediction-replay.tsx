"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { CartesianGrid, ComposedChart, Line, ReferenceLine, XAxis, YAxis } from "recharts";
import { BellRing, CheckCircle2, FastForward, Pause, Play, RotateCcw, ScanSearch, SkipForward } from "lucide-react";
import { RadarSweep } from "@/components/radar-sweep";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, type ChartConfig } from "@/components/ui/chart";
import { fmtDate, fmtNumber, weekStart } from "@/lib/format";
import { cn } from "@/lib/utils";

/** O melodie pentru replay: un trend real (cu backtest) sau un sunet din grupul de control. */
export interface ReplayItem {
  id: string;
  name: string;
  artist: string;
  kind: "trend" | "control";
  threshold: number;
  /** Scorul pe săptămâni. Gol = avem doar rezultatul final (unele controale). */
  series: { week: string; early_score: number; google_trends: number | null }[];
  alertDate: string | null;
  peakDate: string | null;
  peakSource: string | null;
  leadDays: number | null;
  /** Doar pentru control. */
  maxScore?: number;
  totalVideos?: number;
}

const SPEEDS = [
  { label: "1×", ms: 750 },
  { label: "2×", ms: 375 },
];

const chartConfig = {
  score: { label: "Scorul early", color: "var(--radar)" },
  google: { label: "Google Trends", color: "var(--gold)" },
} satisfies ChartConfig;

export function PredictionReplay({ items, initialId }: { items: ReplayItem[]; initialId?: string }) {
  const [selectedId, setSelectedId] = useState(items.find((i) => i.id === initialId)?.id ?? items[0]?.id);
  const [idx, setIdx] = useState(-1); // -1 = nu a pornit
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(0);

  const item = items.find((i) => i.id === selectedId) ?? items[0];
  const series = item.series;
  const last = series.length - 1;

  const started = idx >= 0;
  const done = started && idx >= last;
  // La final replay-ul se oprește singur (fără setState în efect).
  const isPlaying = playing && !done;

  // Pasul replay-ului: o săptămână la fiecare tic.
  useEffect(() => {
    if (!isPlaying) return;
    const t = setInterval(() => setIdx((i) => Math.min(i + 1, last)), SPEEDS[speed].ms);
    return () => clearInterval(t);
  }, [isPlaying, speed, last]);

  const alertIdx = useMemo(() => indexOfWeek(series, item.alertDate), [series, item.alertDate]);
  const peakIdx = useMemo(() => indexOfWeek(series, item.peakDate), [series, item.peakDate]);

  const alerted = alertIdx >= 0 && idx >= alertIdx;
  const cur = started ? series[idx] : null;
  const score = cur?.early_score ?? 0;

  function select(id: string) {
    setSelectedId(id);
    setIdx(-1);
    setPlaying(false);
  }
  function play() {
    if (done || !started) setIdx(0);
    setPlaying(true);
  }

  const data = series.map((p, i) => ({
    week: p.week,
    score: i <= idx ? p.early_score : null,
    google: i <= idx ? p.google_trends : null,
  }));

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
      {/* Alegerea melodiei */}
      <div className="flex flex-col gap-2">
        <span className="text-xs text-muted-foreground">Alege melodia</span>
        {items.map((it) => (
          <button
            key={it.id}
            type="button"
            onClick={() => select(it.id)}
            className={cn(
              "flex flex-col items-start gap-0.5 rounded-lg border px-3 py-2.5 text-left transition-colors",
              it.id === item.id ? "border-radar/60 bg-radar/10" : "hover:bg-muted/60",
            )}
          >
            <span className="flex w-full items-center justify-between gap-2 text-sm font-medium">
              <span className="truncate">{it.name}</span>
              <span
                className={cn(
                  "shrink-0 rounded-full px-1.5 py-0.5 font-mono text-[10px] uppercase",
                  it.kind === "trend" ? "bg-radar/15 text-radar" : "bg-muted text-muted-foreground",
                )}
              >
                {it.kind === "trend" ? "trend" : "control"}
              </span>
            </span>
            <span className="truncate text-xs text-muted-foreground">{it.artist}</span>
          </button>
        ))}
        <p className="pt-2 text-xs leading-relaxed text-muted-foreground">
          Controlul: sunete care n-au explodat, trecute prin același scor și același prag. Acolo radarul nu trebuie să
          dea alertă.
        </p>
      </div>

      <Card className="min-w-0">
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <CardTitle className="text-xl">{item.name}</CardTitle>
            <span className="text-sm text-muted-foreground">{item.artist}</span>
          </div>
          {series.length > 0 && (
            <div className="flex items-center gap-2">
              {isPlaying ? (
                <Button onClick={() => setPlaying(false)} variant="outline">
                  <Pause /> Pauză
                </Button>
              ) : (
                <Button onClick={play}>
                  <Play /> {done ? "Rulează din nou" : started ? "Continuă" : "Rulează predicția"}
                </Button>
              )}
              <Button
                variant="outline"
                size="icon"
                title="O săptămână înainte"
                aria-label="O săptămână înainte"
                disabled={done}
                onClick={() => {
                  setPlaying(false);
                  setIdx((i) => Math.min(i + 1, last));
                }}
              >
                <SkipForward />
              </Button>
              <Button
                variant="outline"
                size="icon"
                title={`Viteză ${SPEEDS[(speed + 1) % SPEEDS.length].label}`}
                aria-label="Schimbă viteza"
                onClick={() => setSpeed((s) => (s + 1) % SPEEDS.length)}
              >
                <FastForward />
              </Button>
              <span className="w-6 font-mono text-xs text-muted-foreground">{SPEEDS[speed].label}</span>
              <Button
                variant="ghost"
                size="icon"
                title="De la capăt"
                aria-label="De la capăt"
                disabled={!started}
                onClick={() => {
                  setPlaying(false);
                  setIdx(-1);
                }}
              >
                <RotateCcw />
              </Button>
            </div>
          )}
        </CardHeader>

        <CardContent className="flex flex-col gap-6">
          {series.length === 0 ? (
            <ControlFinal item={item} />
          ) : (
            <>
              <div className="grid gap-6 md:grid-cols-[1fr_200px]">
                <div className="flex min-w-0 flex-col gap-2">
                  <div className="flex items-baseline justify-between text-xs text-muted-foreground">
                    <span>
                      {started ? (
                        <>
                          Săptămâna <b className="font-mono text-foreground">{idx + 1}</b>/{series.length} · din{" "}
                          <b className="text-foreground">{fmtDate(cur!.week)}</b>
                        </>
                      ) : (
                        "Radarul vede doar trecutul: datele apar săptămână cu săptămână."
                      )}
                    </span>
                    {!done && started && <span className="font-mono">viitorul e ascuns →</span>}
                  </div>
                  <ChartContainer config={chartConfig} className="aspect-auto h-72 w-full">
                    <ComposedChart data={data} margin={{ top: 16, right: 12, bottom: 0, left: -12 }}>
                      <CartesianGrid vertical={false} strokeDasharray="3 3" />
                      <XAxis
                        dataKey="week"
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(w) => fmtDate(w, false)}
                        minTickGap={24}
                      />
                      <YAxis domain={[0, 100]} tickLine={false} axisLine={false} width={40} />
                      <ReferenceLine
                        y={item.threshold}
                        stroke="var(--gold)"
                        strokeOpacity={0.6}
                        strokeDasharray="4 4"
                        label={{
                          value: `prag de alertă ${item.threshold}`,
                          position: "insideTopLeft",
                          fill: "var(--gold)",
                          fontSize: 11,
                        }}
                      />
                      {started && !done && (
                        <ReferenceLine x={series[idx].week} stroke="var(--radar)" strokeOpacity={0.35} />
                      )}
                      {alerted && series[alertIdx] && (
                        <ReferenceLine
                          x={series[alertIdx].week}
                          stroke="var(--gold)"
                          label={{ value: "alertă", position: "top", fill: "var(--gold)", fontSize: 11 }}
                        />
                      )}
                      {done && peakIdx >= 0 && (
                        <ReferenceLine
                          x={series[peakIdx].week}
                          stroke="var(--foreground)"
                          strokeDasharray="4 4"
                          label={{ value: "vârf real", position: "top", fill: "var(--foreground)", fontSize: 11 }}
                        />
                      )}
                      <Line
                        dataKey="google"
                        type="monotone"
                        stroke="var(--color-google)"
                        strokeWidth={2}
                        strokeOpacity={0.8}
                        dot={false}
                        connectNulls={false}
                        isAnimationActive={false}
                      />
                      <Line
                        dataKey="score"
                        type="monotone"
                        stroke="var(--color-score)"
                        strokeWidth={3}
                        dot={(p: { cx?: number; cy?: number; index?: number }) =>
                          p.index === idx && p.cx != null && p.cy != null ? (
                            <circle key="cur" cx={p.cx} cy={p.cy} r={5} fill="var(--radar)" stroke="var(--background)" strokeWidth={2} />
                          ) : (
                            <g key={p.index} />
                          )
                        }
                        connectNulls={false}
                        isAnimationActive={false}
                      />
                    </ComposedChart>
                  </ChartContainer>
                  <div className="flex gap-4 text-xs text-muted-foreground">
                    <Legend color="bg-radar" label="Scorul nostru early (TikTok)" />
                    <Legend color="bg-gold" label="Căutări Google (0–100)" />
                  </div>
                </div>

                <div className="flex flex-col items-center gap-3">
                  <RadarSweep
                    className="w-44"
                    blips={
                      started
                        ? [
                            {
                              angle: 50,
                              distance: 0.1 + ((100 - score) / 100) * 0.88,
                              hot: alerted,
                              label: String(score),
                            },
                          ]
                        : []
                    }
                  />
                  <div className="grid w-full grid-cols-2 gap-2 text-center">
                    <Stat label="Scor early" value={started ? String(score) : "—"} hot={score >= item.threshold} />
                    <Stat
                      label="Google acum"
                      value={started && cur?.google_trends != null ? `${Math.round(cur.google_trends)}` : "—"}
                    />
                  </div>
                </div>
              </div>

              <Verdict
                item={item}
                started={started}
                done={done}
                alerted={alerted}
                googleAtAlert={alertIdx >= 0 ? series[alertIdx].google_trends : null}
              />
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

/** „6 zile”, „19 zile”, dar „26 de zile” (în română, de la 20 în sus se pune „de”). */
function zile(n: number) {
  return n % 100 >= 20 || n === 0 ? `${n} de zile` : n === 1 ? "o zi" : `${n} zile`;
}

/** Indexul săptămânii în care cade data (săptămânile încep duminica, ca în API). */
function indexOfWeek(series: ReplayItem["series"], date: string | null) {
  const w = weekStart(date);
  return w ? series.findIndex((p) => p.week === w) : -1;
}

function Verdict({
  item,
  started,
  done,
  alerted,
  googleAtAlert,
}: {
  item: ReplayItem;
  started: boolean;
  done: boolean;
  alerted: boolean;
  googleAtAlert: number | null;
}) {
  let key: string;
  let body: React.ReactNode;

  if (!started) {
    key = "idle";
    body = (
      <Box icon={<ScanSearch />} tone="muted" title="Gata de scanare">
        Apasă „Rulează predicția”. La fiecare săptămână radarul recalculează scorul doar din clipurile apărute până
        atunci. Dacă scorul trece de {item.threshold}, dă alerta.
      </Box>
    );
  } else if (done) {
    key = "done";
    if (item.kind === "trend" && item.alertDate && item.peakDate) {
      body = (
        <Box icon={<CheckCircle2 />} tone="radar" title="Predicție confirmată">
          Alerta a venit pe <b>{fmtDate(item.alertDate)}</b>. Vârful real a fost în săptămâna din{" "}
          <b>{fmtDate(weekStart(item.peakDate))}</b>
          {item.peakSource ? ` (${item.peakSource})` : ""}: cu{" "}
          <b className="text-radar">{zile(item.leadDays ?? 0)}</b> după alertă.{" "}
          <Link href={`/backtest/${item.id}`} className="underline underline-offset-4">
            Vezi backtest-ul complet
          </Link>
        </Box>
      );
    } else if (item.kind === "control" && !item.alertDate) {
      body = (
        <Box icon={<CheckCircle2 />} tone="radar" title="Fără alarmă falsă">
          Scorul n-a trecut niciodată de {item.threshold}, deci radarul n-a dat alertă. Corect: sunetul n-a explodat.
        </Box>
      );
    } else {
      body = (
        <Box icon={<ScanSearch />} tone="muted" title="Replay terminat">
          {item.alertDate ? `Alertă pe ${fmtDate(item.alertDate)}.` : "Fără alertă."}
        </Box>
      );
    }
  } else if (alerted) {
    key = "alert";
    body = (
      <Box icon={<BellRing />} tone="gold" title={`Alertă · ${fmtDate(item.alertDate)}`}>
        Predicție: <b>acest sunet va exploda.</b>
        {googleAtAlert != null && (
          <>
            {" "}
            Acum, căutările pe Google sunt doar la <b>{Math.round(googleAtAlert)} din 100</b>.
          </>
        )}{" "}
        Continuăm să vedem ce s-a întâmplat.
      </Box>
    );
  } else {
    key = "scan";
    body = (
      <Box icon={<ScanSearch className="animate-pulse" />} tone="muted" title="Scanez…">
        Scorul e sub pragul de {item.threshold}. Nicio alertă încă.
      </Box>
    );
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={key}
        initial={{ opacity: 0, y: 8, scale: key === "alert" ? 0.97 : 1 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.25 }}
      >
        {body}
      </motion.div>
    </AnimatePresence>
  );
}

function ControlFinal({ item }: { item: ReplayItem }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Scor maxim" value={String(item.maxScore ?? "—")} />
        <Stat label="Pragul de alertă" value={String(item.threshold)} />
        <Stat label="Clipuri pe sunet, în total" value={item.totalVideos != null ? fmtNumber(item.totalVideos) : "—"} />
      </div>
      <Box icon={<CheckCircle2 />} tone="radar" title={item.alertDate ? "Alertă" : "Fără alarmă falsă"}>
        {item.alertDate
          ? `Radarul a dat alertă pe ${fmtDate(item.alertDate)}.`
          : `Scorul maxim a fost ${item.maxScore}, sub pragul de ${item.threshold}, deci radarul n-a dat alertă. Corect: sunetul n-a explodat.`}{" "}
        <span className="text-muted-foreground">
          Pentru acest sunet avem doar rezultatul final, nu și scorul pe săptămâni.
        </span>
      </Box>
    </div>
  );
}

function Box({
  icon,
  tone,
  title,
  children,
}: {
  icon: React.ReactNode;
  tone: "muted" | "gold" | "radar";
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex gap-3 rounded-xl border p-4 [&_svg]:size-5 [&_svg]:shrink-0",
        tone === "gold" && "border-gold/50 bg-gold/10 shadow-[0_0_32px_-12px_var(--gold)]",
        tone === "radar" && "border-radar/40 bg-radar/10",
        tone === "muted" && "bg-muted/40",
      )}
    >
      <span className={cn("mt-0.5", tone === "gold" ? "text-gold" : tone === "radar" ? "text-radar" : "text-muted-foreground")}>
        {icon}
      </span>
      <div className="flex flex-col gap-1">
        <span className={cn("font-medium", tone === "gold" && "text-gold")}>{title}</span>
        <p className="text-sm leading-relaxed text-pretty">{children}</p>
      </div>
    </div>
  );
}

function Stat({ label, value, hot }: { label: string; value: string; hot?: boolean }) {
  return (
    <div className="rounded-lg bg-muted/40 px-3 py-2">
      <div className="text-[11px] text-muted-foreground">{label}</div>
      <div className={cn("font-mono text-xl font-semibold tabular-nums", hot && "text-radar")}>{value}</div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={cn("h-0.5 w-4 rounded-full", color)} />
      {label}
    </span>
  );
}
