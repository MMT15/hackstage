import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

/** Etichetă obligatorie pentru conținutul generat cu AI (CLAUDE.md, regula 4). */
export function AiLabel({ cached, className }: { cached?: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-chart-4/40 bg-chart-4/10 px-2 py-0.5 text-[11px] font-medium text-chart-4",
        className,
      )}
    >
      <Sparkles className="size-3" />
      Generat cu AI{cached ? " · din cache" : ""}
    </span>
  );
}
