"use client";

import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceArea,
  ReferenceLine,
  XAxis,
  YAxis,
} from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { fmtDate } from "@/lib/format";
import type { BacktestPoint } from "@/lib/types";

const config = {
  early_score: { label: "Scorul nostru early", color: "var(--radar)" },
  google_trends: { label: "Google Trends", color: "var(--gold)" },
  wikipedia_pct: { label: "Wikipedia (% din maxim)", color: "var(--chart-3)" },
} satisfies ChartConfig;

/**
 * Scorul nostru vs. interesul public. Wikipedia e adus la 0–100 (% din maximul seriei),
 * ca să fie pe aceeași scară cu Google Trends.
 */
export function BacktestChart({
  series,
  threshold,
  alertWeek,
  peakWeek,
}: {
  series: BacktestPoint[];
  threshold: number;
  alertWeek: string | null;
  peakWeek: string | null;
}) {
  const wikiMax = Math.max(0, ...series.map((s) => s.wikipedia_views ?? 0));
  const data = series.map((s) => ({
    ...s,
    wikipedia_pct:
      s.wikipedia_views != null && wikiMax > 0 ? Math.round((s.wikipedia_views / wikiMax) * 100) : null,
  }));
  const hasGoogle = data.some((d) => d.google_trends != null);
  const hasWiki = data.some((d) => d.wikipedia_pct != null);

  return (
    <ChartContainer config={config} className="aspect-auto h-80 w-full">
      <ComposedChart data={data} margin={{ top: 20, right: 12, bottom: 0, left: -12 }}>
        <defs>
          <linearGradient id="bt-google" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--gold)" stopOpacity={0.35} />
            <stop offset="100%" stopColor="var(--gold)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} strokeDasharray="3 3" />
        <XAxis dataKey="week" tickLine={false} axisLine={false} tickFormatter={(w) => fmtDate(w, false)} />
        <YAxis domain={[0, 100]} tickLine={false} axisLine={false} width={40} />
        <ChartTooltip
          content={<ChartTooltipContent labelFormatter={(w) => `Săptămâna din ${fmtDate(String(w))}`} />}
        />
        {alertWeek && peakWeek && (
          <ReferenceArea
            x1={alertWeek}
            x2={peakWeek}
            fill="var(--gold)"
            fillOpacity={0.07}
            label={{ value: "fereastra de aur", position: "insideTop", fill: "var(--gold)", fontSize: 11 }}
          />
        )}
        <ReferenceLine
          y={threshold}
          stroke="var(--radar)"
          strokeOpacity={0.5}
          strokeDasharray="2 4"
          label={{ value: `prag ${threshold}`, position: "insideBottomLeft", fill: "var(--radar)", fontSize: 11 }}
        />
        {alertWeek && <ReferenceLine x={alertWeek} stroke="var(--gold)" strokeDasharray="4 4" />}
        {peakWeek && <ReferenceLine x={peakWeek} stroke="var(--muted-foreground)" strokeDasharray="4 4" />}
        {hasGoogle && (
          <Area
            dataKey="google_trends"
            type="monotone"
            stroke="var(--color-google_trends)"
            strokeWidth={2}
            fill="url(#bt-google)"
          />
        )}
        {hasWiki && (
          <Line
            dataKey="wikipedia_pct"
            type="monotone"
            stroke="var(--color-wikipedia_pct)"
            strokeWidth={2}
            strokeDasharray="5 4"
            dot={false}
          />
        )}
        <Line
          dataKey="early_score"
          type="monotone"
          stroke="var(--color-early_score)"
          strokeWidth={3}
          dot={{ r: 3, fill: "var(--radar)" }}
        />
      </ComposedChart>
    </ChartContainer>
  );
}
