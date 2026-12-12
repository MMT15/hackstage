"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Maximize, Printer, X } from "lucide-react";
import { SLIDES, type SlideDef } from "./slides";

// Slide-ul curent stă în URL (#3), ca un refresh sau „înapoi” din demo să revină unde eram.
function subscribe(cb: () => void) {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
}
function readIndex() {
  const n = Number.parseInt(window.location.hash.slice(1), 10);
  return Number.isFinite(n) ? Math.min(Math.max(n - 1, 0), SLIDES.length - 1) : 0;
}
function goTo(i: number) {
  const n = Math.min(Math.max(i, 0), SLIDES.length - 1);
  history.replaceState(null, "", `#${n + 1}`);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

export function Deck() {
  const index = useSyncExternalStore(subscribe, readIndex, () => 0);
  const next = useCallback(() => goTo(readIndex() + 1), []);
  const prev = useCallback(() => goTo(readIndex() - 1), []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (["ArrowRight", "PageDown", " ", "Enter"].includes(e.key)) {
        e.preventDefault();
        next();
      } else if (["ArrowLeft", "PageUp", "Backspace"].includes(e.key)) {
        e.preventDefault();
        prev();
      } else if (e.key === "Home") goTo(0);
      else if (e.key === "End") goTo(SLIDES.length - 1);
      else if (e.key === "f" || e.key === "F") toggleFullscreen();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  const slide = SLIDES[index];

  return (
    <div className="pitch-deck fixed inset-0 z-[100] flex flex-col bg-background print:static print:block">
      {/* Ecran: un slide, scalat să încapă */}
      <div className="relative grid flex-1 place-items-center overflow-hidden print:hidden" onClick={next}>
        {/* Animație CSS la schimbarea slide-ului (key nou = remontare), fără stări care se pot bloca. */}
        <div key={slide.id} className="animate-in fade-in slide-in-from-bottom-1 duration-200 motion-reduce:animate-none">
          <SlideFrame slide={slide} index={index} />
        </div>
      </div>

      <Controls index={index} onPrev={prev} onNext={next} />

      {/* Print / PDF: toate slide-urile, câte unul pe pagină */}
      <div className="hidden print:block">
        {SLIDES.map((s, i) => (
          <div key={s.id} className="pitch-print-page">
            <SlideFrame slide={s} index={i} print />
          </div>
        ))}
      </div>
    </div>
  );
}

function SlideFrame({ slide, index, print }: { slide: SlideDef; index: number; print?: boolean }) {
  return (
    <section
      aria-label={`Slide ${index + 1} din ${SLIDES.length}`}
      className={`@container relative aspect-video overflow-hidden bg-background ${
        print ? "h-full w-full" : "w-[min(100vw,calc((100dvh-3rem)*16/9))]"
      }`}
    >
      {slide.image ? (
        // Graficele din pitch/grafice/ puse ca atare (1600×900, au deja titlul și fundalul lor).
        // eslint-disable-next-line @next/next/no-img-element
        <img src={slide.image.src} alt={slide.image.alt} className="absolute inset-0 size-full object-contain" />
      ) : (
        <div className="slide-grid absolute inset-0 px-[7cqw] pt-[5cqw] pb-[7cqw]">
          {print && slide.printBody ? slide.printBody : slide.body}
        </div>
      )}
      {/* Graficele au deja sursa scrisă în ele: acolo nu punem footer. */}
      {!slide.image && (
        <footer className="absolute inset-x-[7cqw] bottom-[2.2cqw] flex items-end justify-between gap-[3cqw] text-[1.05cqw] text-muted-foreground/80">
          <span className="text-pretty">
            {(print && slide.printSource) || slide.source ? `Sursa: ${(print && slide.printSource) || slide.source}` : null}
          </span>
          <span className="shrink-0 font-mono tabular-nums">
            Trend Radar · {index + 1}/{SLIDES.length}
          </span>
        </footer>
      )}
    </section>
  );
}

function Controls({ index, onPrev, onNext }: { index: number; onPrev: () => void; onNext: () => void }) {
  const notes = SLIDES[index].notes;
  return (
    <div className="flex h-12 shrink-0 items-center gap-3 border-t border-border/60 px-4 text-xs text-muted-foreground print:hidden">
      <Link href="/" className="inline-flex items-center gap-1 hover:text-foreground" title="Înapoi la aplicație">
        <X className="size-4" /> Ieșire
      </Link>
      <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted" aria-hidden>
        <div
          className="h-full rounded-full bg-radar transition-[width] duration-300"
          style={{ width: `${((index + 1) / SLIDES.length) * 100}%` }}
        />
      </div>
      <span className="hidden max-w-[40%] truncate lg:inline" title={notes}>
        {notes}
      </span>
      <span className="font-mono tabular-nums">
        {index + 1}/{SLIDES.length}
      </span>
      <IconButton label="Înapoi (←)" onClick={onPrev} disabled={index === 0}>
        <ChevronLeft />
      </IconButton>
      <IconButton label="Înainte (→)" onClick={onNext} disabled={index === SLIDES.length - 1}>
        <ChevronRight />
      </IconButton>
      <IconButton label="Ecran complet (F)" onClick={toggleFullscreen}>
        <Maximize />
      </IconButton>
      <IconButton label="PDF (printare)" onClick={() => window.print()}>
        <Printer />
      </IconButton>
    </div>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="grid size-8 place-items-center rounded-md hover:bg-muted hover:text-foreground disabled:opacity-30 [&_svg]:size-4"
    >
      {children}
    </button>
  );
}

function toggleFullscreen() {
  if (document.fullscreenElement) void document.exitFullscreen();
  else void document.documentElement.requestFullscreen();
}
