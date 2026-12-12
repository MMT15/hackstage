"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import type { LagCorrelation } from "@/lib/types";

const config = {
  google_r: { label: "Google Trends", color: "var(--gold)" },
  wikipedia_r: { label: "Wikipedia", color: "var(--chart-3)" },
} satisfies ChartConfig;

/** Corelația dintre clipurile virale (TikTok) și interesul public, cu decalaj de N săptămâni. */
export function LagChart({ data }: { data: LagCorrelation[] }) {
  return (
    <ChartContainer config={config} className="aspect-auto h-56 w-full">
      <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
        <CartesianGrid vertical={false} strokeDasharray="3 3" />
        <XAxis
          dataKey="lag_weeks"
          tickLine={false}
          axisLine={false}
          tickFormatter={(l) => (l === 0 ? "aceeași săpt." : `+${l} săpt.`)}
        />
        <YAxis domain={[0, 1]} tickLine={false} axisLine={false} width={36} />
        <ChartTooltip content={<ChartTooltipContent labelFormatter={(l) => `Decalaj: ${l} săptămâni`} />} />
        <Bar dataKey="google_r" fill="var(--color-google_r)" radius={[3, 3, 0, 0]} />
        <Bar dataKey="wikipedia_r" fill="var(--color-wikipedia_r)" radius={[3, 3, 0, 0]} />
      </BarChart>
    </ChartContainer>
  );
}
