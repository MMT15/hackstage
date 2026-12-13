"use client";

// „Seismograful” piesei: clipurile noi pe săptămână față de ritmul normal învățat de model.
// Zona dintre linie și ritmul normal se colorează doar unde clipurile trec peste normal (abaterea).

import { useEffect, useMemo, useRef, useState } from "react";
import { fmtCompact, fmtDate } from "@/lib/format";
import type { RadarWeek } from "@/lib/types";

const PAD = { top: 56, right: 20, bottom: 36, left: 36 };
const Z_ALERT = 2; // de la ce abatere marcăm săptămâna

type Pt = { x: number; y: number };

/** Curbă netedă prin puncte (Catmull-Rom → Bézier), fără să depășească mult valorile. */
function smooth(points: Pt[]): string {
  if (points.length < 2) return points.length ? `M${points[0].x},${points[0].y}` : "";
  let d = `M${points[0].x},${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const t = 0.18;
    d += ` C${p1.x + (p2.x - p0.x) * t},${p1.y + (p2.y - p0.y) * t} ${p2.x - (p3.x - p1.x) * t},${p2.y - (p3.y - p1.y) * t} ${p2.x},${p2.y}`;
  }
  return d;
}

export function Seismograph({ data, accent = "var(--radar)" }: { data: RadarWeek[]; accent?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(900);
  const [hover, setHover] = useState<number | null>(null);
  const h = w < 640 ? 300 : 380;

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(320, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const g = useMemo(() => {
    const max = Math.max(4, ...data.map((d) => Math.max(d.clips, d.expected_clips ?? 0))) * 1.15;
    const iw = w - PAD.left - PAD.right;
    const ih = h - PAD.top - PAD.bottom;
    const x = (i: number) => PAD.left + (data.length < 2 ? iw / 2 : (i / (data.length - 1)) * iw);
    const y = (v: number) => PAD.top + ih - (v / max) * ih;
    const actual = data.map((d, i) => ({ x: x(i), y: y(d.clips) }));
    const expected = data.map((d, i) => ({ x: x(i), y: y(d.expected_clips ?? 0) }));
    const hasExpected = data.some((d) => d.expected_clips != null);
    const base = y(0);
    const ticks = [0, 1, 2, 3].map((k) => Math.round((max / 1.15) * (k / 3)));
    // săptămâna cu abaterea cea mai mare (pentru notă)
    let peak = -1;
    data.forEach((d, i) => {
      if ((d.anomaly_z ?? 0) >= Z_ALERT && (peak < 0 || (d.anomaly_z ?? 0) > (data[peak].anomaly_z ?? 0))) peak = i;
    });
    return { x, y, actual, expected, hasExpected, base, ticks, peak, iw };
  }, [data, w, h]);

  if (!data.length) return null;

  const linePath = smooth(g.actual);
  const expPath = smooth(g.expected);
  const areaUnder = `${linePath} L${g.actual.at(-1)!.x},${g.base} L${g.actual[0].x},${g.base} Z`;
  const expArea = `${expPath} L${g.expected.at(-1)!.x},${g.base} L${g.expected[0].x},${g.base} Z`;
  const step = data.length > 1 ? g.iw / (data.length - 1) : g.iw;
  const labelEvery = w < 640 ? 3 : data.length > 14 ? 2 : 1;

  const hv = hover != null ? data[hover] : null;
  const peak = g.peak >= 0 ? data[g.peak] : null;

  return (
    <div ref={wrap} className="relative w-full select-none">
      <svg
        width="100%"
        height={h}
        viewBox={`0 0 ${w} ${h}`}
        className="block overflow-visible"
        role="img"
        aria-label={`Clipuri noi pe săptămână, ${data.length} săptămâni, față de ritmul normal`}
        onPointerMove={(e) => {
          const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
          const i = Math.round((e.clientX - r.left - PAD.left) / step);
          setHover(Math.min(data.length - 1, Math.max(0, i)));
        }}
        onPointerLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id="seis-under" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={accent} stopOpacity="0.16" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </linearGradient>
          <linearGradient id="seis-over" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={accent} stopOpacity="0.55" />
            <stop offset="100%" stopColor={accent} stopOpacity="0.12" />
          </linearGradient>
          <clipPath id="seis-above-normal">
            <path d={`${expPath} L${g.expected.at(-1)!.x},${PAD.top - 40} L${g.expected[0].x},${PAD.top - 40} Z`} />
          </clipPath>
        </defs>

        {/* grila orizontală, discretă */}
        {g.ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={w - PAD.right} y1={g.y(t)} y2={g.y(t)} className="stroke-foreground/[0.07]" />
            <text x={PAD.left - 10} y={g.y(t)} dy="0.32em" textAnchor="end" className="fill-muted-foreground text-[11px] tabular-nums">
              {t}
            </text>
          </g>
        ))}

        {/* ritmul normal: banda de sub linia așteptată */}
        {g.hasExpected && (
          <>
            <path d={expArea} className="fill-foreground/[0.05]" />
            <path d={expPath} fill="none" className="stroke-foreground/45" strokeWidth={1.5} strokeDasharray="5 6" />
          </>
        )}

        {/* sub linia reală, slab; peste normal, intens */}
        <path d={areaUnder} fill="url(#seis-under)" />
        {g.hasExpected && (
          <g clipPath="url(#seis-above-normal)">
            <path d={areaUnder} fill="url(#seis-over)" />
          </g>
        )}
        <path d={linePath} fill="none" stroke={accent} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />

        {/* săptămânile cu abatere: punct plin + tijă */}
        {data.map((d, i) =>
          (d.anomaly_z ?? 0) >= Z_ALERT ? (
            <g key={d.week}>
              <line x1={g.actual[i].x} x2={g.actual[i].x} y1={g.actual[i].y} y2={g.base} stroke={accent} strokeOpacity={0.35} />
              <circle cx={g.actual[i].x} cy={g.actual[i].y} r={4.5} fill={accent} />
            </g>
          ) : (
            <circle key={d.week} cx={g.actual[i].x} cy={g.actual[i].y} r={2.5} className="fill-background" stroke={accent} strokeWidth={1.5} />
          ),
        )}

        {/* nota la cea mai mare abatere */}
        {peak && (
          <PeakNote x={g.actual[g.peak].x} y={g.actual[g.peak].y} w={w} week={peak} accent={accent} />
        )}

        {/* axa timpului */}
        {data.map((d, i) =>
          i % labelEvery === 0 || i === data.length - 1 ? (
            <text key={d.week} x={g.x(i)} y={h - 10} textAnchor="middle" className="fill-muted-foreground text-[11px]">
              {fmtDate(d.week, false)}
            </text>
          ) : null,
        )}

        {/* cursorul */}
        {hover != null && (
          <g pointerEvents="none">
            <line x1={g.x(hover)} x2={g.x(hover)} y1={PAD.top - 12} y2={g.base} className="stroke-foreground/30" />
            <circle cx={g.actual[hover].x} cy={g.actual[hover].y} r={6} fill="none" className="stroke-foreground" strokeWidth={1.5} />
          </g>
        )}
      </svg>

      {hv && hover != null && (
        <div
          className="pointer-events-none absolute top-0 z-10 w-56 rounded-xl border border-border bg-popover/95 p-3 text-sm shadow-2xl shadow-black/40 backdrop-blur"
          style={{ left: Math.min(Math.max(g.x(hover) - 112, 0), w - 224) }}
        >
          <div className="font-medium">Săptămâna din {fmtDate(hv.week)}</div>
          <dl className="mt-2 grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 text-muted-foreground">
            <dt>Clipuri noi</dt>
            <dd className="text-right font-medium text-foreground tabular-nums">{hv.clips}</dd>
            {hv.expected_clips != null && (
              <>
                <dt>Ritm normal</dt>
                <dd className="text-right tabular-nums">~{Math.round(hv.expected_clips)}</dd>
              </>
            )}
            <dt>De la creatori mici</dt>
            <dd className="text-right tabular-nums">{hv.small_creator_clips}</dd>
            <dt>Vizualizări</dt>
            <dd className="text-right tabular-nums">{fmtCompact(hv.clip_views)}</dd>
          </dl>
        </div>
      )}

      <table className="sr-only">
        <caption>Clipuri noi pe săptămână față de ritmul normal</caption>
        <thead>
          <tr>
            <th>Săptămâna</th>
            <th>Clipuri</th>
            <th>Ritm normal</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.week}>
              <td>{fmtDate(d.week)}</td>
              <td>{d.clips}</td>
              <td>{d.expected_clips ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PeakNote({ x, y, w, week, accent }: { x: number; y: number; w: number; week: RadarWeek; accent: string }) {
  const times = week.expected_clips ? week.clips / week.expected_clips : null;
  const right = x > w - 230;
  const tx = right ? x - 14 : x + 14;
  const ty = Math.max(18, y - 30);
  return (
    <g pointerEvents="none">
      <line x1={x} x2={tx} y1={y} y2={ty + 6} stroke={accent} strokeOpacity={0.6} />
      <text x={tx} y={ty} textAnchor={right ? "end" : "start"} className="fill-foreground text-[15px] font-semibold">
        {times && times >= 1.5 ? `de ${times.toLocaleString("ro-RO", { maximumFractionDigits: 1 })}× ritmul normal` : `${week.clips} clipuri`}
      </text>
      <text x={tx} y={ty + 18} textAnchor={right ? "end" : "start"} className="fill-muted-foreground text-[12px]">
        {week.clips} clipuri noi, de obicei ~{Math.round(week.expected_clips ?? 0)}
      </text>
    </g>
  );
}
