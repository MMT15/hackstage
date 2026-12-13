"use client";

// Câmpul de clipuri: fiecare punct e un clip TikTok. La scroll, punctele își schimbă forma
// (radar → sunetele piesei → ritmul normal → abaterea → alertele A/B/C).
// Desenăm pe canvas 2D, fără biblioteci. Progresul vine din containerul cu scroll (prop `progress`).

import { useEffect, useRef } from "react";

export const SCENES = 5; // 0 radar, 1 sunete, 2 ritm normal, 3 abatere, 4 alerte

type RGB = [number, number, number];
const WHITE: RGB = [226, 236, 240];
const DIM: RGB = [120, 140, 150];
const GREEN: RGB = [74, 222, 128];
const GOLD: RGB = [240, 190, 80];
const CORAL: RGB = [255, 128, 110];

interface P {
  x: number;
  y: number;
  r1: number;
  r2: number;
  r3: number;
  lag: number;
  phase: number;
}

interface Target {
  x: number;
  y: number;
  c: RGB;
  a: number;
}

// Ponderile sunetelor unei piese (scena 1): oficial, sped-up, remix, „original sound” de la fani.
const SOUNDS = [
  { label: "sunetul oficial", share: 0.4, c: WHITE },
  { label: "sped-up", share: 0.22, c: GREEN },
  { label: "remix", share: 0.16, c: GREEN },
  { label: "„original sound” de la fani", share: 0.22, c: GOLD },
];
const ALERTS = [
  { letter: "A", c: GREEN },
  { letter: "B", c: GOLD },
  { letter: "C", c: CORAL },
];

const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

export function ClipField({ progress }: { progress: React.RefObject<number> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Canvas-ul nu înțelege var(--font-...): luăm numele fonturilor încărcate de next/font.
    const rootStyle = getComputedStyle(document.documentElement);
    const sansFont = rootStyle.getPropertyValue("--font-sans").trim() || "system-ui, sans-serif";
    const displayFont = rootStyle.getPropertyValue("--font-display").trim() || sansFont;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let parts: P[] = [];
    let raf = 0;
    let visible = true;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const n = w < 768 ? 1100 : 2200;
      if (parts.length !== n) {
        parts = Array.from({ length: n }, () => ({
          x: w * Math.random(),
          y: h * Math.random(),
          r1: Math.random(),
          r2: Math.random(),
          r3: Math.random(),
          lag: 0.05 + Math.random() * 0.07,
          phase: Math.random() * Math.PI * 2,
        }));
      }
    };

    // Zona în care desenăm: pe desktop jumătatea dreaptă (textul stă în stânga), pe mobil tot ecranul.
    const stage = () => {
      const wide = w >= 768;
      const x0 = wide ? w * (w >= 1024 ? 0.5 : 0.44) : w * 0.06;
      const x1 = wide ? w * (w >= 1024 ? 0.88 : 0.96) : w * 0.94;
      // vh: înălțimea folosită de desen (pe mobil doar partea de sus; textul stă jos).
      return { x0, x1, sw: x1 - x0, cx: (x0 + x1) / 2, cy: wide ? h * 0.52 : h * 0.3, wide, vh: wide ? h : h * 0.5 };
    };

    const scene = (s: number, i: number, p: P, t: number): Target => {
      const st = stage();
      const R = Math.min(st.sw, st.vh) * 0.38;
      const vh = st.vh;
      switch (s) {
        case 0: {
          // Radarul: un disc cu inele; raza care se rotește aprinde punctele.
          const ring = p.r3 < 0.28 ? (Math.floor(p.r3 * 14) % 4) + 1 : 0;
          const rad = ring ? (R * ring) / 4 : R * Math.sqrt(p.r2);
          const ang = p.r1 * Math.PI * 2;
          const beam = (t * (reduce ? 0.35 : 0.9)) % (Math.PI * 2);
          let d = beam - ang;
          d = ((d % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
          const lit = Math.exp(-d * 2.2);
          return {
            x: st.cx + Math.cos(ang - Math.PI / 2) * rad,
            y: st.cy + Math.sin(ang - Math.PI / 2) * rad,
            c: lit > 0.25 ? GREEN : ring ? DIM : WHITE,
            a: 0.4 + lit * 0.6,
          };
        }
        case 1: {
          // Sunetele piesei: 4 grupuri, mărimea = ce parte din clipuri au.
          let acc = 0;
          let k = 0;
          for (; k < SOUNDS.length - 1; k++) {
            acc += SOUNDS[k].share;
            if (p.r1 < acc) break;
          }
          const c = soundCenter(k, st, vh);
          const cr = R * 0.95 * Math.sqrt(SOUNDS[k].share);
          const ang = p.r2 * Math.PI * 2;
          const rr = cr * Math.sqrt(p.r3);
          return { x: c.x + Math.cos(ang) * rr, y: c.y + Math.sin(ang) * rr, c: SOUNDS[k].c, a: 0.8 };
        }
        case 2:
        case 3: {
          // Ritmul normal (o bandă liniștită), apoi abaterea: la capăt, clipurile sar mult peste normal.
          const x = st.x0 + p.r1 * st.sw;
          const u = p.r1;
          const base = st.cy + Math.sin(u * 22 + p.r3 * 2) * vh * 0.012 + (p.r2 - 0.5) * vh * 0.06;
          if (s === 2) return { x, y: base, c: u > 0.8 ? WHITE : DIM, a: 0.75 };
          const bump = Math.exp(-((u - 0.88) ** 2) / 0.0035);
          const peak = vh * 0.36 * bump;
          const y = base - peak * p.r2 * (0.6 + 0.4 * p.r3);
          return { x, y, c: bump > 0.2 ? GREEN : DIM, a: bump > 0.2 ? 0.95 : 0.6 };
        }
        default: {
          // Alertele: trei grupuri, A verde, B auriu, C coral.
          const k = i % 3;
          const gx = st.x0 + st.sw * (0.2 + k * 0.3);
          const cr = R * 0.42;
          const ang = p.r2 * Math.PI * 2;
          const rr = cr * Math.sqrt(p.r3);
          return {
            x: gx + Math.cos(ang) * rr,
            y: st.cy - vh * 0.04 + Math.sin(ang) * rr,
            c: ALERTS[k].c,
            a: 0.85,
          };
        }
      }
    };

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (!visible) return;
      const t = now / 1000;
      const raw = Math.min(SCENES - 1, Math.max(0, progress.current ?? 0));
      const a = Math.floor(raw);
      const b = Math.min(SCENES - 1, a + 1);
      // Scena stă pe loc cât citești textul; trecerea are loc la mijlocul pasului.
      const f = smooth(clamp01((raw - a - 0.3) / 0.45));
      const jitter = reduce ? 0.4 : 1.6;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const size = w < 768 ? 1.6 : 1.9;

      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        const A = scene(a, i, p, t);
        const B = a === b ? A : scene(b, i, p, t);
        const tx = A.x + (B.x - A.x) * f + Math.sin(t * 1.3 + p.phase) * jitter;
        const ty = A.y + (B.y - A.y) * f + Math.cos(t * 1.1 + p.phase) * jitter;
        p.x += (tx - p.x) * p.lag * 1.6;
        p.y += (ty - p.y) * p.lag * 1.6;
        const r = A.c[0] + (B.c[0] - A.c[0]) * f;
        const g = A.c[1] + (B.c[1] - A.c[1]) * f;
        const bl = A.c[2] + (B.c[2] - A.c[2]) * f;
        ctx.globalAlpha = A.a + (B.a - A.a) * f;
        ctx.fillStyle = `rgb(${r | 0},${g | 0},${bl | 0})`;
        ctx.fillRect(p.x, p.y, size, size);
      }

      // Etichetele scenelor, vizibile doar cât scena e pe ecran.
      const weight = (s: number) => clamp01(1 - Math.abs(raw - s) * 2.2);
      const st = stage();
      ctx.font = `500 ${st.wide ? 14 : 12}px ${sansFont}`;
      ctx.textAlign = "center";

      const w1 = weight(1);
      if (w1 > 0) {
        ctx.globalAlpha = w1;
        SOUNDS.forEach((s, k) => {
          const c = soundCenter(k, st, st.vh);
          const cr = Math.min(st.sw, st.vh) * 0.38 * 0.95 * Math.sqrt(s.share);
          ctx.fillStyle = `rgb(${s.c.join(",")})`;
          ctx.fillText(s.label, c.x, c.y + cr + 22);
        });
      }
      const w2 = Math.max(weight(2), weight(3));
      if (w2 > 0) {
        ctx.globalAlpha = w2 * 0.8;
        ctx.strokeStyle = "rgb(120,140,150)";
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.moveTo(st.x0, st.cy);
        ctx.lineTo(st.x1, st.cy);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "rgb(170,185,195)";
        ctx.textAlign = "left";
        ctx.fillText("ritmul normal al piesei", st.x0, st.cy + st.vh * 0.07);
        const w3 = weight(3);
        if (w3 > 0) {
          ctx.globalAlpha = w3;
          ctx.fillStyle = "rgb(74,222,128)";
          ctx.textAlign = "right";
          ctx.fillText("abaterea: săptămâna asta", st.x0 + st.sw * 0.95, st.cy - st.vh * 0.31 - 18);
        }
        ctx.textAlign = "center";
      }
      const w4 = weight(4);
      if (w4 > 0) {
        ctx.globalAlpha = w4;
        ctx.font = `800 ${st.wide ? 56 : 36}px ${displayFont}`;
        ALERTS.forEach((al, k) => {
          const gx = st.x0 + st.sw * (0.2 + k * 0.3);
          ctx.fillStyle = `rgb(${al.c.join(",")})`;
          ctx.fillText(al.letter, gx, st.cy + Math.min(st.sw, st.vh) * 0.38 * 0.42 + (st.wide ? 64 : 44));
        });
      }
      ctx.globalAlpha = 1;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [progress]);

  return <canvas ref={canvasRef} aria-hidden className="size-full" />;
}

function soundCenter(k: number, st: { x0: number; sw: number; cy: number }, h: number) {
  const spots = [
    { x: 0.3, y: -0.12 },
    { x: 0.72, y: -0.2 },
    { x: 0.62, y: 0.2 },
    { x: 0.24, y: 0.24 },
  ];
  return { x: st.x0 + st.sw * spots[k].x, y: st.cy + h * spots[k].y };
}
