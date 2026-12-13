"use client";

import { CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fmtCompact, fmtDate } from "@/lib/format";
import type { StreamPoint } from "@/lib/types";

/** Streamuri Spotify România (linie) față de ritmul normal învățat (punctat). */
export function StreamsChart({ data }: { data: StreamPoint[] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height: 256 }}>
        <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={(d: string) => fmtDate(d, false)}
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
            minTickGap={24}
          />
          <YAxis tickFormatter={(v: number) => fmtCompact(v)} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} width={48} />
          <Tooltip
            contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8 }}
            labelFormatter={(d) => fmtDate(String(d))}
            formatter={(v, name) => [typeof v === "number" ? v.toLocaleString("ro-RO") : String(v), name]}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Line dataKey="streams" name="Streamuri" stroke="#1DB954" strokeWidth={2} dot={false} isAnimationActive={false} />
          <Line
            dataKey="expected"
            name="Ritmul normal (învățat)"
            stroke="var(--gold)"
            strokeDasharray="4 3"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
