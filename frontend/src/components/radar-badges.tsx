import { Badge } from "@/components/ui/badge";
import type { AlertType, RadarAlert, RadarStatus, SpotifyChart, YouTubeChart } from "@/lib/types";
import { cn } from "@/lib/utils";

export const ALERT_META: Record<AlertType, { icon: string; short: string; style: string }> = {
  A: { icon: "🟢", short: "Piesă nouă pornește", style: "border-radar/40 bg-radar/15 text-radar" },
  B: { icon: "🔁", short: "Piesă veche redescoperită", style: "border-chart-4/40 bg-chart-4/15 text-chart-4" },
  C: { icon: "⚠️", short: "Neoficialul preia trendul", style: "border-gold/40 bg-gold/15 text-gold" },
};

export const RADAR_STATUS_LABEL: Record<RadarStatus, string> = {
  alert: "Alertă",
  watch: "De urmărit",
  quiet: "Liniște",
  no_data: "Fără date încă",
};

const STATUS_STYLE: Record<RadarStatus, string> = {
  alert: "border-gold/40 bg-gold/15 text-gold",
  watch: "border-radar/40 bg-radar/10 text-radar",
  quiet: "border-border bg-muted text-muted-foreground",
  no_data: "border-dashed border-border text-muted-foreground",
};

export function AlertBadge({ alert, className }: { alert: RadarAlert; className?: string }) {
  const m = ALERT_META[alert.type];
  return (
    <Badge variant="outline" className={cn(m.style, className)} title={alert.label}>
      <span aria-hidden>{m.icon}</span> {alert.type} · {m.short}
      {alert.source && (
        <span className="opacity-70">
          · {alert.source === "spotify_ro" ? "Spotify RO" : alert.source === "youtube_ro" ? "YouTube RO" : "TikTok"}
        </span>
      )}
    </Badge>
  );
}

export function RadarStatusBadge({ status, className }: { status: RadarStatus; className?: string }) {
  return (
    <Badge variant="outline" className={cn(STATUS_STYLE[status], className)}>
      {RADAR_STATUS_LABEL[status]}
    </Badge>
  );
}

/** „#12 ↑5 · +24% în 7 zile” din topul zilnic Spotify România. */
export function SpotifyBadge({ chart, className }: { chart: SpotifyChart; className?: string }) {
  const up = chart.pos_change.startsWith("+") || chart.pos_change === "NEW";
  const g = chart.growth_7d;
  return (
    <Badge
      variant="outline"
      className={cn("border-[#1DB954]/40 bg-[#1DB954]/10 text-[#1DB954]", className)}
      title="Topul zilnic Spotify România (kworb.net)"
    >
      Spotify RO #{chart.pos}
      {chart.pos_change !== "=" && <span>{up ? " ↑" : " ↓"}{chart.pos_change.replace(/^[+-]/, "")}</span>}
      {g != null && <span className="opacity-80"> · {g >= 0 ? "+" : ""}{Math.round(g * 100)}% / 7 zile</span>}
    </Badge>
  );
}

/** „YouTube RO #4 · +12% / săpt.” din topul săptămânal YouTube România. */
export function YouTubeBadge({ chart, className }: { chart: YouTubeChart; className?: string }) {
  const g = chart.growth_7d;
  return (
    <Badge
      variant="outline"
      className={cn("border-[#FF0033]/40 bg-[#FF0033]/10 text-[#FF4D6A]", className)}
      title="Topul săptămânal YouTube România (kworb.net)"
    >
      YouTube RO #{chart.pos}
      {chart.pos_change !== "=" && <span> ({chart.pos_change})</span>}
      {g != null && <span className="opacity-80"> · {g >= 0 ? "+" : ""}{Math.round(g * 100)}% / săpt.</span>}
    </Badge>
  );
}
