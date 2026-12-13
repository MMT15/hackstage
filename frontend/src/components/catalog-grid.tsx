"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { FadeIn } from "@/components/fade-in";
import { RadarTrackCard } from "@/components/radar-track-card";
import type { RadarSummary } from "@/lib/types";
import { cn } from "@/lib/utils";

type FilterKey = "all" | "alert" | "A" | "B" | "C" | "spotify" | "youtube" | "discovered" | "tiktok";

const FILTERS: { key: FilterKey; label: string; test: (t: RadarSummary) => boolean }[] = [
  { key: "all", label: "Toate", test: () => true },
  { key: "alert", label: "Cu alertă", test: (t) => t.alerts.length > 0 },
  { key: "A", label: "🟢 A", test: (t) => t.alerts.some((a) => a.type === "A") },
  { key: "B", label: "🔁 B", test: (t) => t.alerts.some((a) => a.type === "B") },
  { key: "C", label: "⚠️ C", test: (t) => t.alerts.some((a) => a.type === "C") },
  { key: "spotify", label: "În topul Spotify RO", test: (t) => !!t.charts?.spotify_ro },
  { key: "youtube", label: "În topul YouTube RO", test: (t) => !!t.charts?.youtube_ro },
  { key: "tiktok", label: "Cu date TikTok", test: (t) => t.sounds_count > 0 },
  { key: "discovered", label: "Descoperite automat", test: (t) => !!t.discovered },
];

/** Grila catalogului, cu filtre și căutare (totul în browser, datele vin deja de la server). */
export function CatalogGrid({ tracks }: { tracks: RadarSummary[] }) {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [query, setQuery] = useState("");
  const counts = useMemo(
    () => Object.fromEntries(FILTERS.map((f) => [f.key, tracks.filter(f.test).length])) as Record<FilterKey, number>,
    [tracks],
  );
  const q = query.trim().toLowerCase();
  const shown = tracks.filter(
    (t) =>
      FILTERS.find((f) => f.key === filter)!.test(t) &&
      (!q || `${t.title} ${t.artist}`.toLowerCase().includes(q)),
  );

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.filter((f) => f.key === "all" || counts[f.key] > 0).map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={cn(
              "rounded-full border px-3 py-1 text-sm transition-colors",
              filter === f.key ? "border-radar bg-radar/15 text-radar" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {f.label} <span className="font-mono text-xs opacity-70">{counts[f.key]}</span>
          </button>
        ))}
        <label className="ml-auto flex items-center gap-2 rounded-full border px-3 py-1 text-sm text-muted-foreground">
          <Search className="size-3.5" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Caută piesă sau artist"
            className="w-44 bg-transparent text-foreground outline-none placeholder:text-muted-foreground"
          />
        </label>
      </div>
      {shown.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">Nicio piesă pentru filtrul ales.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((t, i) => (
            <FadeIn key={t.track_id} index={i}>
              <RadarTrackCard track={t} />
            </FadeIn>
          ))}
        </div>
      )}
    </section>
  );
}
