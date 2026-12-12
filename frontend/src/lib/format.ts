import type { CreatorBucket, SoundKind, TrendStatus } from "./types";

const nf = new Intl.NumberFormat("ro-RO");
const compact = new Intl.NumberFormat("ro-RO", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export const fmtNumber = (n: number) => nf.format(n);
export const fmtCompact = (n: number) => compact.format(n);

const months = ["ian", "feb", "mar", "apr", "mai", "iun", "iul", "aug", "sep", "oct", "nov", "dec"];

/** "2025-04-22" → "22 apr 2025" (fără fus orar: datele vin ca zile calendaristice). */
export function fmtDate(iso: string | null, withYear = true): string {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-").map(Number);
  return withYear ? `${d} ${months[m - 1]} ${y}` : `${d} ${months[m - 1]}`;
}

/** Duminica săptămânii în care cade data (așa sunt etichetate săptămânile în API). */
export function weekStart(iso: string | null): string | null {
  if (!iso) return null;
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() - dt.getUTCDay());
  return dt.toISOString().slice(0, 10);
}

export const STATUS_LABEL: Record<TrendStatus, string> = {
  golden_window: "Fereastra de aur",
  rising: "În creștere",
  peaked: "A atins vârful",
};

export const SOUND_KIND_LABEL: Record<SoundKind, string> = {
  official: "Oficial",
  original_sound: "Sunet original",
  remix: "Remix",
  other_language: "Altă limbă",
  other: "Altul",
};

export const BUCKET_LABEL: Record<CreatorBucket, string> = {
  "<10k": "sub 10k followeri",
  "10k-50k": "10k–50k followeri",
  "50k-500k": "50k–500k followeri",
  "500k+": "peste 500k followeri",
};
