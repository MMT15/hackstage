"use client";

import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fmtDate } from "@/lib/format";
import type { RadarWeek } from "@/lib/types";

/** Clipuri pe săptămână (bare) față de ritmul normal învățat de model (linie). */
export function RadarRhythmChart({ data }: { data: RadarWeek[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height: 288 }}>
        <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
          <CartesianGrid stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="week"
            tickFormatter={(w: string) => fmtDate(w, false)}
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
            minTickGap={24}
          />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
          <Tooltip
            contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8 }}
            labelFormatter={(w) => `Săptămâna din ${fmtDate(String(w))}`}
            formatter={(v, name) => [typeof v === "number" ? v.toLocaleString("ro-RO") : String(v), name]}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="clips" name="Clipuri" fill="var(--radar)" radius={[3, 3, 0, 0]} isAnimationActive={false} />
          <Line
            dataKey="expected_clips"
            name="Ritmul normal (învățat)"
            stroke="var(--gold)"
            strokeDasharray="4 3"
            dot={false}
            strokeWidth={2}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
