import { Suspense } from "react";
import { FadeIn } from "@/components/fade-in";
import { ALERT_META } from "@/components/radar-badges";
import { RadarTrackCard } from "@/components/radar-track-card";
import { Skeleton } from "@/components/ui/skeleton";
import { getRadar } from "@/lib/api";
import { fmtDate } from "@/lib/format";
import type { AlertType } from "@/lib/types";

export const metadata = { title: "Catalogul vostru · Trend Radar" };

export default function CatalogPage() {
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <Catalog />
    </Suspense>
  );
}

async function Catalog() {
  const tracks = await getRadar();
  const asOf = tracks.find((t) => t.data_as_of)?.data_as_of ?? null;
  const withData = tracks.filter((t) => t.status !== "no_data").length;
  const count = (type: AlertType) => tracks.filter((t) => t.alerts.some((a) => a.type === type)).length;

  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-5">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-radar">Radarul catalogului</p>
        <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Care dintre piesele voastre a început deja să fie un trend.
        </h1>
        <p className="max-w-2xl text-muted-foreground text-pretty">
          Urmărim doar piese Global Records, cu toate sunetele lor de pe TikTok: oficiale, sped up, remixuri și
          „original sound” urcate de fani. Nu ghicim gusturi: semnalăm când oameni reali fac deja ceva cu o piesă,
          cu dovezile în față. Decizia rămâne la voi.
        </p>
        <dl className="flex flex-wrap gap-8 pt-2">
          <Kpi label="Piese urmărite" value={`${withData}/${tracks.length}`} />
          {(["A", "B", "C"] as const).map((t) => (
            <Kpi key={t} label={`${ALERT_META[t].icon} ${t} · ${ALERT_META[t].short}`} value={String(count(t))} />
          ))}
        </dl>
        <p className="text-xs text-muted-foreground">
          {asOf ? `Date colectate pe ${fmtDate(asOf)}. Nu sunt live: le colectăm înainte de demo.` : "Datele nu au fost încă colectate."}{" "}
          Publicul din România e aproximat prin clipurile cu descriere în română (TikTok nu dă țara clipului). Eșantion: cele mai populare 100 de clipuri pe sunet, nu toate clipurile; clipurile foarte noi apar rar în el, deci „Liniște” înseamnă „niciun semnal în eșantion”, nu „sigur nimic”.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tracks.map((t, i) => (
          <FadeIn key={t.track_id} index={i}>
            <RadarTrackCard track={t} />
          </FadeIn>
        ))}
      </section>
    </div>
  );
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-mono text-3xl font-semibold tabular-nums">{value}</dd>
    </div>
  );
}

function CatalogSkeleton() {
  return (
    <div className="flex flex-col gap-10">
      <Skeleton className="h-12 w-3/4" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-64 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
