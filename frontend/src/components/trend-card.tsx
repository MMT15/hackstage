import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardAction } from "@/components/ui/card";
import { ScoreRing } from "@/components/score-ring";
import { Sparkline } from "@/components/sparkline";
import { StatusBadge } from "@/components/status-badge";
import { fmtCompact, fmtDate, weekStart } from "@/lib/format";
import type { TrendSummary } from "@/lib/types";

export function TrendCard({ trend }: { trend: TrendSummary }) {
  return (
    <Link href={`/trends/${trend.id}`} className="group block focus-visible:outline-none">
      <Card className="h-full transition-all group-hover:ring-radar/40 group-focus-visible:ring-2 group-focus-visible:ring-radar">
        <CardHeader>
          <CardTitle className="flex items-center gap-1.5 text-lg">
            {trend.name}
            <ArrowUpRight className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
          </CardTitle>
          <CardDescription>{trend.artist}</CardDescription>
          <CardAction>
            <ScoreRing score={trend.early_score} />
          </CardAction>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={trend.status} />
            {trend.platforms.map((p) => (
              <span key={p} className="font-mono text-[11px] uppercase text-muted-foreground">
                {p}
              </span>
            ))}
          </div>

          <Sparkline data={trend.sparkline} alertWeek={weekStart(trend.alert_date)} id={trend.id} />

          <div className="grid grid-cols-3 gap-2 border-t pt-3 text-xs">
            <Stat label="Alertă" value={fmtDate(trend.alert_date, false)} accent="gold" />
            <Stat label="Vârf" value={fmtDate(trend.peak_date, false)} />
            <Stat
              label="Avans"
              value={trend.lead_time_days != null ? `${trend.lead_time_days} zile` : "—"}
              accent="radar"
              icon
            />
          </div>
          <p className="text-xs text-muted-foreground">
            {trend.sounds_count} sunete
            {trend.total_videos > 0 && <> · {fmtCompact(trend.total_videos)} clipuri</>}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}

function Stat({
  label,
  value,
  accent,
  icon,
}: {
  label: string;
  value: string;
  accent?: "gold" | "radar";
  icon?: boolean;
}) {
  const color = accent === "gold" ? "text-gold" : accent === "radar" ? "text-radar" : "text-foreground";
  return (
    <div>
      <div className="text-muted-foreground">{label}</div>
      <div className={`flex items-center gap-1 font-mono font-medium tabular-nums ${color}`}>
        {icon && <Clock className="size-3" />}
        {value}
      </div>
    </div>
  );
}
