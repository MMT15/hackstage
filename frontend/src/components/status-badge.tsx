import { Badge } from "@/components/ui/badge";
import { STATUS_LABEL } from "@/lib/format";
import type { TrendStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const STYLE: Record<TrendStatus, string> = {
  golden_window: "border-gold/40 bg-gold/15 text-gold",
  rising: "border-radar/40 bg-radar/15 text-radar",
  peaked: "border-border bg-muted text-muted-foreground",
};

export function StatusBadge({ status, className }: { status: TrendStatus; className?: string }) {
  return (
    <Badge variant="outline" className={cn(STYLE[status], className)}>
      {STATUS_LABEL[status]}
    </Badge>
  );
}
