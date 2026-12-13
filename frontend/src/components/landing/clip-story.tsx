"use client";

// Povestea pe scroll: canvas-ul stă lipit de ecran (sticky), iar pașii de text trec peste el.
// Fiecare pas are înălțimea ecranului; progresul (0 → SCENES-1) spune ce formă au punctele.

import { useEffect, useRef, useState } from "react";
import { ClipField, SCENES } from "./clip-field";

const RAIL = ["Radar", "Sunete", "Ritm normal", "Abatere", "Alerte"];

export function ClipStory({ children }: { children: React.ReactNode }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const el = wrapRef.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top;
      const p = Math.min(SCENES - 1, Math.max(0, -top / window.innerHeight));
      progress.current = p;
      setActive(Math.round(p));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div ref={wrapRef} className="relative">
      <div className="pointer-events-none sticky top-0 h-svh">
        <ClipField progress={progress} />
        {/* Unde ești în poveste: o șină discretă în dreapta, se aprinde pasul curent. */}
        <ol className="absolute top-1/2 right-4 hidden -translate-y-1/2 flex-col gap-3 text-right text-xs lg:flex">
          {RAIL.map((label, i) => (
            <li
              key={label}
              className={`flex items-center justify-end gap-2 transition-colors duration-300 ${
                i === active ? "text-foreground" : "text-muted-foreground/50"
              }`}
            >
              {label}
              <span
                className={`h-px transition-all duration-300 ${i === active ? "w-8 bg-radar" : "w-3 bg-current"}`}
              />
            </li>
          ))}
        </ol>
      </div>
      <div className="relative -mt-[100svh]">{children}</div>
    </div>
  );
}
