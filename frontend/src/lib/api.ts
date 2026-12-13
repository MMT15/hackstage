// Stratul de date. Fără NEXT_PUBLIC_API_URL citim din shared/mock_trends.json;
// cu NEXT_PUBLIC_API_URL=http://localhost:8000 vorbim cu backend-ul FastAPI.
// Contract: shared/api.md

import mock from "@shared/mock_trends.json";
import catalog from "@shared/catalog.json";
import { RADAR_EXEMPLU, radarDetailExemplu, radarExemplu } from "./radar-exemplu";
import type {
  Backtest,
  Brief,
  BriefRequest,
  RadarDetail,
  RadarItem,
  Track,
  TrendDetail,
  TrendSummary,
} from "./types";

export const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
export const USING_MOCK = !API_URL;

type MockFile = Record<string, unknown>;
const M = mock as unknown as MockFile;

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { cache: "no-store" });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body.detail ?? `Eroare ${res.status} la ${path}`);
  }
  return res.json() as Promise<T>;
}

export async function getTrends(): Promise<TrendSummary[]> {
  if (USING_MOCK) return M["GET /trends"] as TrendSummary[];
  return get<TrendSummary[]>("/trends");
}

export async function getTrend(id: string): Promise<TrendDetail> {
  if (USING_MOCK) {
    const detail = M[`GET /trends/${id}`] as TrendDetail | undefined;
    if (detail) return detail;
    // Mock-ul are detaliu doar pentru trendul-poveste: completăm restul din listă.
    const summary = (M["GET /trends"] as TrendSummary[]).find((t) => t.id === id);
    if (!summary) throw new ApiError(404, `Trendul „${id}” nu există.`);
    return {
      ...summary,
      explanation: null,
      peak_source: null,
      sounds: [],
      timeline: summary.sparkline.map((p) => ({
        week: p.date,
        viral_clips: p.value,
        small_creator_clips: 0,
        clip_views: 0,
        early_score: 0,
        google_trends: null,
        wikipedia_views: null,
      })),
      signals: [],
      example_posts: [],
    };
  }
  return get<TrendDetail>(`/trends/${encodeURIComponent(id)}`);
}

export async function getBacktest(id: string): Promise<Backtest> {
  if (USING_MOCK) {
    const bt = M[`GET /backtest/${id}`] as Backtest | undefined;
    if (!bt) throw new ApiError(404, `Nu există backtest pentru „${id}” în mock.`);
    return bt;
  }
  return get<Backtest>(`/backtest/${encodeURIComponent(id)}`);
}

export async function getCatalog(): Promise<Track[]> {
  // Piesele reale din shared/catalog.json, și pe mock (D17).
  if (USING_MOCK) return catalog as Track[];
  return get<Track[]>("/catalog");
}

/**
 * Radarul catalogului (D19). Până are Pista A endpoint-ul, întoarcem listă goală:
 * exemplele inventate apar doar cu NEXT_PUBLIC_RADAR_EXEMPLU=1 (lib/radar-exemplu.ts).
 */
export async function getRadar(): Promise<RadarItem[]> {
  let real: RadarItem[] = [];
  if (USING_MOCK) real = (M["GET /radar"] as RadarItem[] | undefined) ?? [];
  else {
    try {
      real = await get<RadarItem[]>("/radar");
    } catch (e) {
      if (!(e instanceof ApiError && e.status === 404)) throw e;
    }
  }
  if (real.length || !RADAR_EXEMPLU) return real;
  return radarExemplu(await getCatalog());
}

/** O piesă din radar. `null` = piesa e în catalog, dar radarul n-are încă date pentru ea. */
export async function getRadarTrack(id: string): Promise<{ detail: RadarDetail | null; exemplu: boolean }> {
  let real: RadarDetail | null = null;
  if (USING_MOCK) real = (M[`GET /radar/${id}`] as RadarDetail | undefined) ?? null;
  else {
    try {
      real = await get<RadarDetail>(`/radar/${encodeURIComponent(id)}`);
    } catch (e) {
      if (!(e instanceof ApiError && e.status === 404)) throw e;
    }
  }
  if (real || !RADAR_EXEMPLU) return { detail: real, exemplu: false };
  const ex = radarDetailExemplu(await getCatalog(), id);
  return { detail: ex, exemplu: ex != null };
}

export async function postBrief(req: BriefRequest): Promise<Brief> {
  if (USING_MOCK) {
    await new Promise((r) => setTimeout(r, 900)); // să vedem starea de loading
    return { ...(M["POST /brief"] as Brief), ...req };
  }
  const res = await fetch(`${API_URL}/brief`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body.detail ?? `Eroare ${res.status} la /brief`);
  }
  return res.json() as Promise<Brief>;
}
