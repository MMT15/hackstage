import { Badge } from "@/components/ui/badge";
import type { AlertType, RadarAlert, RadarStatus } from "@/lib/types";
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
