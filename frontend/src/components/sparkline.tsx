"use client";

import { Area, AreaChart, ReferenceLine, ResponsiveContainer, XAxis } from "recharts";
import type { SparkPoint } from "@/lib/types";

/** Clipuri virale pe săptămână. Linia verticală marchează săptămâna alertei. */
export function Sparkline({
  data,
  alertWeek,
  id,
}: {
  data: SparkPoint[];
  alertWeek?: string | null;
  id: string;
}) {
  const gid = `spark-${id}`;
  return (
    <div className="h-16 w-full">
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 320, height: 64 }}>
        <AreaChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--radar)" stopOpacity={0.45} />
              <stop offset="100%" stopColor="var(--radar)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="date" hide />
          {alertWeek &&<ReferenceLine x={alertWeek} stroke="var(--gold)" strokeDasharray="3 3" />}
          <Area
            type="monotone"
            dataKey="value"
            stroke="var(--radar)"
            strokeWidth={2}
            fill={`url(#${gid})`}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
