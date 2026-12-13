// Prima pagină: „Radarul catalogului” (D19), spus pe scroll.
// Punctele din fundal sunt clipuri; la fiecare pas își schimbă forma (components/landing/clip-field.tsx).

import { WhyItMatters } from "@/components/why-it-matters";
import Link from "next/link";
import { Suspense } from "react";
import { ClipStory } from "@/components/landing/clip-story";
import { ArrowUpRight } from "lucide-react";
import { getCatalog, getRadar } from "@/lib/api";
import { ALERT_META, STATUS_TEXT } from "@/lib/alerts";
import type { RadarItem, Track } from "@/lib/types";

export default function HomePage() {
  return (
    <div className="bleed -mt-8 -mb-8">
      <ClipStory>
        <Hero />
        <Step title="Toate sunetele unei piese." tone="Nu doar cel oficial.">
          Pe TikTok, o piesă trăiește pe mai multe sunete: cel urcat de label, variante sped-up, remixuri și
          „original sound” urcat de fani. Radarul le adună pe toate sub piesa voastră.
        </Step>
        <Step title="Învățăm ritmul normal." tone="Pentru fiecare piesă.">
          Câte clipuri noi apar de obicei într-o săptămână, cine le face, câte vizualizări strâng. Modelul
          învață ritmul obișnuit al fiecărei piese din catalog.
        </Step>
        <Step title="Semnalăm abaterea." tone="Măsurăm, nu presupunem.">
          Când clipurile noi sar mult peste ritmul normal, mai ales la creatori mici, radarul o vede. Nu facem
          presupuneri despre gusturi: măsurăm ce fac deja ascultătorii reali cu muzica voastră.
        </Step>
        <AlertsStep />
      </ClipStory>

      <Suspense fallback={<div className="h-28 border-y border-border/60" />}>
        <CatalogMarquee />
      </Suspense>

      <WhyItMatters className="mx-auto w-full max-w-6xl px-4 pt-24 sm:px-6" />

      <section id="catalog" className="mx-auto w-full max-w-6xl scroll-mt-16 px-4 py-28 sm:px-6">
        <h2 className="display stretch-in text-[clamp(2rem,4.6vw,4rem)]">
          Catalogul vostru,
          <span className="block text-muted-foreground">pe radar.</span>
        </h2>
        <Suspense fallback={<p className="mt-12 text-muted-foreground">Se încarcă catalogul…</p>}>
          <CatalogList />
        </Suspense>
      </section>

      <section className="border-t border-border/60">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-28 sm:px-6">
          <p className="display stretch-in max-w-4xl text-[clamp(1.6rem,3.6vw,3rem)] text-balance">
            Nu vă spunem ce trend să copiați.
            <span className="block text-radar">
              Vă spunem care dintre piesele voastre a început deja să fie un trend.
            </span>
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/metodologie"
              className="rounded-full bg-foreground px-6 py-3 font-medium text-background transition-transform hover:-translate-y-0.5"
            >
              Cum lucrează radarul
            </Link>
            <a
              href="https://github.com/MMT15/hackstage/blob/main/prezentare/Trend_Radar.pdf"
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-border px-6 py-3 font-medium transition-colors hover:bg-foreground/5"
            >
              Prezentarea (PDF)
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

function Hero() {
  return (
    <section className="flex min-h-[calc(100svh-3.5rem)] flex-col justify-end px-4 pt-16 pb-10 sm:px-8 lg:px-12">
      <h1 className="display hero-stretch text-[clamp(2.4rem,7vw,7rem)]">
        Piesele voastre,
        <span className="block text-muted-foreground">înainte să explodeze.</span>
      </h1>
      <div className="mt-8 flex flex-wrap items-end justify-between gap-8">
        <p className="max-w-md text-lg text-muted-foreground text-pretty">
          Trend Radar urmărește pe TikTok fiecare piesă Global Records, cu toate sunetele ei, și vă spune care a
          început deja să fie un trend.
        </p>
        <a href="#cum" className="scroll-cue group flex items-center gap-3 text-sm text-muted-foreground">
          Derulează
          <span className="relative h-10 w-px overflow-hidden bg-border">
            <span className="scroll-cue-line absolute inset-x-0 top-0 h-1/2 bg-radar" />
          </span>
        </a>
      </div>
    </section>
  );
}

function Step({ title, tone, children }: { title: string; tone: string; children: React.ReactNode }) {
  return (
    <section className="flex min-h-svh items-end px-4 pb-10 sm:px-8 md:items-center md:pb-0 lg:px-12">
      <div className="step-card max-w-[30rem] rounded-2xl bg-background/80 p-5 backdrop-blur-sm md:bg-transparent md:p-0 md:backdrop-blur-none">
        <h2 className="display stretch-in text-[clamp(1.6rem,3.2vw,2.8rem)]">{title}</h2>
        <p className="mt-3 text-base font-medium text-radar">{tone}</p>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground text-pretty">{children}</p>
      </div>
    </section>
  );
}

const ALERT_TYPES = [
  { type: "A", name: "Piesă nouă care pornește", text: "Lansată în ultimii doi ani; scorul early trece pragul.", color: "text-radar" },
  { type: "B", name: "Piesă veche redescoperită", text: "Clipurile recente sunt mult peste ritmul ei de până acum.", color: "text-gold" },
  { type: "C", name: "Versiunea neoficială preia trendul", text: "Un sunet urcat de fani crește mai repede decât cel oficial.", color: "text-coral" },
];

function AlertsStep() {
  return (
    <section id="cum" className="flex min-h-svh items-end px-4 pb-10 sm:px-8 md:items-center md:pb-0 lg:px-12">
      <div className="step-card max-w-[30rem] rounded-2xl bg-background/80 p-5 backdrop-blur-sm md:bg-transparent md:p-0 md:backdrop-blur-none">
        <h2 className="display stretch-in text-[clamp(1.6rem,3.2vw,2.8rem)]">Trei feluri de alertă.</h2>
        <ul className="mt-8 flex flex-col gap-5">
          {ALERT_TYPES.map((a) => (
            <li key={a.type} className="grid grid-cols-[2.5rem_1fr] gap-3">
              <span className={`display text-3xl leading-none ${a.color}`}>{a.type}</span>
              <span>
                <span className="block text-base font-medium">{a.name}</span>
                <span className="text-muted-foreground">{a.text}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-muted-foreground">
          Fiecare alertă vine cu dovezile și cu un plan de acțiune pentru label. Decizia rămâne la voi.
        </p>
      </div>
    </section>
  );
}

async function CatalogMarquee() {
  const tracks = await getCatalog().catch(() => [] as Track[]);
  if (!tracks.length) return null;
  const row = [...tracks, ...tracks, ...tracks];
  return (
    <section aria-label="Piesele din catalog" className="overflow-hidden border-y border-border/60 py-6">
      <div className="marquee flex w-max gap-12 whitespace-nowrap">
        {row.map((t, i) => (
          <span key={i} className="display text-[clamp(1.4rem,3vw,2.6rem)]">
            {t.artist} <span className="text-muted-foreground">{t.title}</span>
            <span className="ml-12 inline-block size-3 -translate-y-1/2 rounded-full bg-radar align-middle" />
          </span>
        ))}
      </div>
    </section>
  );
}

async function CatalogList() {
  const [tracks, radar] = await Promise.all([
    getCatalog().catch(() => [] as Track[]),
    getRadar().catch(() => [] as RadarItem[]),
  ]);
  const byId = new Map(radar.map((r) => [r.track_id, r]));
  const asOf = radar.find((r) => r.data_as_of)?.data_as_of;
  // Întâi piesele cu alertă, apoi cele de urmărit; în rest, ordinea din catalog.
  const rank = { alert: 0, watch: 1, quiet: 2, no_data: 3 } as const;
  const ordered = [...tracks].sort(
    (a, b) => rank[byId.get(a.id)?.status ?? "no_data"] - rank[byId.get(b.id)?.status ?? "no_data"],
  );

  return (
    <div className="mt-14">
      <ul className="border-t border-border/60">
        {ordered.map((t) => (
          <li key={t.id} className="row-in border-b border-border/60">
            <Link
              href={`/radar/${t.id}`}
              className="group flex items-center gap-6 rounded-2xl py-6 transition-[background-color,padding] duration-300 hover:bg-foreground/[0.035] hover:px-4 focus-visible:outline-2 focus-visible:outline-radar"
            >
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-baseline gap-x-4">
                  <span className="text-xl font-semibold tracking-tight sm:text-2xl">{t.title}</span>
                  <span className="text-muted-foreground">
                    {t.artist}
                    {t.year ? `, ${t.year}` : ""}
                  </span>
                </span>
                <span className="mt-3 block sm:hidden">
                  <RadarStatus item={byId.get(t.id)} />
                </span>
              </span>
              <span className="hidden sm:block">
                <RadarStatus item={byId.get(t.id)} />
              </span>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors group-hover:border-foreground group-hover:bg-foreground group-hover:text-background">
                <ArrowUpRight className="size-4 transition-transform group-hover:rotate-45" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-muted-foreground">
        {asOf
          ? `Date colectate pe ${asOf}. Nu sunt live: le colectăm înainte de demo.`
          : "Radarul se umple după colectarea datelor de pe TikTok pentru fiecare piesă."}
      </p>
    </div>
  );
}

function RadarStatus({ item }: { item?: RadarItem }) {
  if (!item) {
    return (
      <span className="flex items-center gap-2 text-sm text-muted-foreground">
        <span className="size-1.5 animate-pulse rounded-full bg-muted-foreground" />
        se colectează
      </span>
    );
  }
  if (item.status === "alert") {
    return (
      <span className="flex flex-wrap gap-2">
        {item.alerts.map((a) => (
          <span key={a.type} className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm ring-1 ${ALERT_META[a.type].chip}`}>
            <span className="display leading-none">{a.type}</span>
            {a.label}
          </span>
        ))}
      </span>
    );
  }
  return <span className="text-sm text-muted-foreground">{STATUS_TEXT[item.status]}</span>;
}
