import type { AlertType, RadarItem } from "./types";

/** Cele trei tipuri de alertă (D19), cu culoarea lor. Aceleași peste tot în UI. */
export const ALERT_META: Record<AlertType, { name: string; color: string; text: string; chip: string }> = {
  A: { name: "Piesă nouă care pornește", color: "var(--radar)", text: "text-radar", chip: "bg-radar/12 text-radar ring-radar/30" },
  B: { name: "Piesă veche redescoperită", color: "var(--gold)", text: "text-gold", chip: "bg-gold/12 text-gold ring-gold/30" },
  C: { name: "Versiunea neoficială preia trendul", color: "var(--coral)", text: "text-coral", chip: "bg-coral/12 text-coral ring-coral/30" },
};

export const STATUS_TEXT: Record<RadarItem["status"], string> = {
  alert: "alertă",
  watch: "semnal, sub prag",
  quiet: "liniște",
  no_data: "n-am găsit sunete",
};

/** Culoarea principală a piesei: a primei alerte, altfel verdele radarului. */
export function accentOf(item: Pick<RadarItem, "alerts">): string {
  return item.alerts[0] ? ALERT_META[item.alerts[0].type].color : "var(--radar)";
}
