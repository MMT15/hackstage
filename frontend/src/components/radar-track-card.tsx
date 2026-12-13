import Link from "next/link";
import { AlertBadge, RadarStatusBadge, SpotifyBadge, YouTubeBadge } from "@/components/radar-badges";
import { Sparkline } from "@/components/sparkline";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { fmtCompact } from "@/lib/format";
import type { RadarSummary } from "@/lib/types";
import { cn } from "@/lib/utils";

export function RadarTrackCard({ track }: { track: RadarSummary }) {
  const empty = track.status === "no_data";
  return (
    <Link href={`/catalog/${track.track_id}`} className="group block h-full">
      <Card
        className={cn(
          "h-full transition-colors group-hover:ring-radar/40",
          track.status === "alert" && "ring-gold/40",
          empty && "opacity-70",
        )}
      >
        <CardHeader className="gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <RadarStatusBadge status={track.status} />
            {track.year && <span className="font-mono text-[11px] text-muted-foreground">{track.year}</span>}
            {track.discovered && (
              <span className="rounded-full border border-dashed px-2 py-0.5 text-[11px] text-muted-foreground">
                descoperită automat
              </span>
            )}
          </div>
          <CardTitle className="text-lg leading-tight">{track.title}</CardTitle>
          <p className="text-sm text-muted-foreground">{track.artist}</p>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {track.charts?.spotify_ro && <SpotifyBadge chart={track.charts.spotify_ro} className="w-fit" />}
          {track.charts?.youtube_ro && <YouTubeBadge chart={track.charts.youtube_ro} className="w-fit" />}
          {track.alerts.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {track.alerts.map((a) => (
                <AlertBadge key={a.type} alert={a} />
              ))}
            </div>
          )}
          {empty && track.charts ? null : empty ? (
            <p className="text-sm text-muted-foreground">
              {track.sounds_count > 0
                ? `${track.sounds_count === 1 ? "1 sunet găsit" : `${track.sounds_count} sunete găsite`}; clipurile nu au fost încă colectate, deci nu putem spune nimic.`
                : "Nu am găsit încă sunetele piesei pe TikTok."}
            </p>
          ) : (
            track.sounds_count === 0 ? (
              <p className="text-xs text-muted-foreground">Semnal doar din topuri; sunetele TikTok nu au fost încă colectate.</p>
            ) : (
            <>
              <Sparkline data={track.sparkline} id={track.track_id} />
              <dl className="grid grid-cols-3 gap-2 text-xs">
                <Stat label="Scor early" value={String(track.early_score)} />
                <Stat label="Anomalie (z)" value={track.anomaly_z != null ? track.anomaly_z.toFixed(1) : "—"} />
                <Stat
                  label="Pe neoficial"
                  value={track.unofficial_share != null ? `${Math.round(track.unofficial_share * 100)}%` : "—"}
                />
              </dl>
              <p className="text-xs text-muted-foreground">
                {track.sounds_count === 1 ? "1 sunet" : `${track.sounds_count} sunete`} · {fmtCompact(track.total_videos)} clipuri în total
              </p>
            </>
            )
          )}
        </CardContent>
      </Card>
    </Link>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-mono text-base font-semibold tabular-nums">{value}</dd>
    </div>
  );
}
