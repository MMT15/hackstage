"use client";

import { Bar, CartesianGrid, ComposedChart, Line, ReferenceLine, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { fmtDate } from "@/lib/format";
import type { TimelinePoint } from "@/lib/types";

const config = {
  viral_clips: { label: "Clipuri virale", color: "var(--chart-3)" },
  small_creator_clips: { label: "De la creatori mici", color: "var(--chart-1)" },
  early_score: { label: "Scor early", color: "var(--radar)" },
  google_trends: { label: "Google Trends", color: "var(--gold)" },
} satisfies ChartConfig;

/** Săptămână cu săptămână: clipuri (bare), scorul early și interesul public (linii, 0–100). */
export function TrendTimelineChart({
  data,
  alertWeek,
  peakWeek,
}: {
  data: TimelinePoint[];
  alertWeek: string | null;
  peakWeek: string | null;
}) {
  const hasGoogle = data.some((d) => d.google_trends != null);
  const hasScore = data.some((d) => d.early_score > 0);
  return (
    <ChartContainer config={config} className="aspect-auto h-72 w-full">
      <ComposedChart data={data} margin={{ top: 16, right: 8, bottom: 0, left: -8 }}>
        <CartesianGrid vertical={false} strokeDasharray="3 3" />
        <XAxis dataKey="week" tickLine={false} axisLine={false} tickFormatter={(w) => fmtDate(w, false)} />
        <YAxis yAxisId="clips" tickLine={false} axisLine={false} width={36} />
        <YAxis yAxisId="pct" orientation="right" domain={[0, 100]} tickLine={false} axisLine={false} width={32} />
        <ChartTooltip
          content={<ChartTooltipContent labelFormatter={(w) => `Săptămâna din ${fmtDate(String(w))}`} />}
        />
        {alertWeek && (
          <ReferenceLine
            yAxisId="clips"
            x={alertWeek}
            stroke="var(--gold)"
            strokeDasharray="4 4"
            label={{ value: "Alertă", position: "insideTopLeft", fill: "var(--gold)", fontSize: 11 }}
          />
        )}
        {peakWeek && (
          <ReferenceLine
            yAxisId="clips"
            x={peakWeek}
            stroke="var(--muted-foreground)"
            strokeDasharray="4 4"
            label={{ value: "Vârf", position: "insideTopRight", fill: "var(--muted-foreground)", fontSize: 11 }}
          />
        )}
        <Bar yAxisId="clips" dataKey="viral_clips" fill="var(--color-viral_clips)" radius={[3, 3, 0, 0]} />
        <Bar yAxisId="clips" dataKey="small_creator_clips" fill="var(--color-small_creator_clips)" radius={[3, 3, 0, 0]} />
        {hasScore && (
          <Line yAxisId="pct" dataKey="early_score" stroke="var(--color-early_score)" strokeWidth={2.5} dot={false} type="monotone" />
        )}
        {hasGoogle && (
          <Line
            yAxisId="pct"
            dataKey="google_trends"
            stroke="var(--color-google_trends)"
            strokeWidth={2}
            strokeDasharray="5 4"
            dot={false}
            type="monotone"
          />
        )}
      </ComposedChart>
    </ChartContainer>
  );
}
