// Date de EXEMPLU pentru radar, ca să putem lucra la UI până are Pista A endpoint-urile (D19).
// Sunt inventate și marcate [EXEMPLU]: apar doar cu NEXT_PUBLIC_RADAR_EXEMPLU=1 și nu ajung pe slide-uri.
// Când backend-ul răspunde la /radar, datele reale au prioritate și fișierul ăsta nu mai e folosit.

import type { ActionPlan, RadarDetail, RadarItem, RadarWeek, Track } from "./types";

export const RADAR_EXEMPLU = process.env.NEXT_PUBLIC_RADAR_EXEMPLU === "1";

const AS_OF = "2026-12-12";

/** 12 săptămâni: ritm normal stabil, apoi abaterea din ultimele 2-3. */
function weeks(base: number, tail: number[]): RadarWeek[] {
  const start = Date.UTC(2026, 8, 20); // duminică, 20 sep 2026
  const noise = [0.9, 1.1, 1, 0.8, 1.2, 1, 0.95, 1.05, 1.1];
  const clips = [...noise.map((n) => Math.round(base * n)), ...tail].slice(-12);
  return clips.map((c, i) => {
    const expected = base * (1 + i * 0.01);
    const z = (c - expected) / Math.max(1, Math.sqrt(expected));
    return {
      week: new Date(start + i * 7 * 864e5).toISOString().slice(0, 10),
      clips: c,
      small_creator_clips: Math.round(c * 0.6),
      clip_views: c * 41000,
      expected_clips: Math.round(expected * 10) / 10,
      anomaly_z: Math.round(z * 10) / 10,
      early_score: Math.min(100, Math.max(0, Math.round(20 + z * 14))),
    };
  });
}

function detail(track: Track, i: number): RadarDetail {
  const kind = i % 3; // 0 = C, 1 = B, 2 = liniște
  const timeline = kind === 0 ? weeks(3, [5, 9, 14]) : kind === 1 ? weeks(2, [3, 7, 11]) : weeks(4, [4, 5, 4]);
  const last = timeline[timeline.length - 1];
  const alerts =
    kind === 0
      ? [{ type: "C" as const, label: "Versiunea neoficială preia trendul", date: "2026-12-07" }]
      : kind === 1
        ? [{ type: "B" as const, label: "Piesă veche redescoperită", date: "2026-12-06" }]
        : [];
  return {
    track_id: track.id,
    title: track.title,
    artist: track.artist,
    year: track.year ?? null,
    status: alerts.length ? "alert" : "quiet",
    alerts,
    early_score: last.early_score ?? 0,
    anomaly_z: last.anomaly_z,
    sounds_count: 4,
    total_videos: 182000 - i * 21000,
    unofficial_share: kind === 0 ? 0.71 : 0.34,
    sparkline: timeline.map((w) => ({ date: w.week, value: w.clips })),
    data_as_of: AS_OF,
    explanation:
      kind === 2
        ? null
        : "[EXEMPLU] Clipurile noi au sărit peste ritmul obișnuit al piesei în ultimele două săptămâni, mai ales la creatori mici și pe un sunet urcat de fani.",
    sounds: [
      { sound_id: `${track.id}-s1`, title: `${track.title} (sped up)`, author: "[EXEMPLU] fan", kind: "original_sound", is_official: false, created_date: "2026-11-20", videos: 130000, recent_clips: kind === 0 ? 14 : 3 },
      { sound_id: `${track.id}-s2`, title: track.title, author: track.artist, kind: "official", is_official: true, created_date: "2024-03-01", videos: 41000, recent_clips: kind === 1 ? 9 : 3 },
      { sound_id: `${track.id}-s3`, title: `${track.title} (remix)`, author: "[EXEMPLU] dj", kind: "remix", is_official: false, created_date: "2025-06-11", videos: 8200, recent_clips: 2 },
      { sound_id: `${track.id}-s4`, title: "original sound", author: "[EXEMPLU] creator", kind: "original_sound", is_official: false, created_date: "2026-10-02", videos: 2800, recent_clips: 1 },
    ],
    timeline,
    signals:
      kind === 2
        ? []
        : [
            { key: "anomaly", label: "Clipuri peste ritmul normal", value: `${last.clips} clipuri vs. ~${Math.round(last.expected_clips ?? 0)} de obicei`, date: "2026-12-06", weight: 0.4 },
            { key: "small_creators", label: "Creatori mici, mulți", value: "6 din 10 clipuri, sub 10k followeri", date: "2026-12-05", weight: 0.3 },
            ...(kind === 0
              ? [{ key: "unofficial_overtakes", label: "Sunetul neoficial crește mai repede", value: "14 clipuri noi vs. 3 pe oficial", date: "2026-12-07", weight: 0.3 }]
              : []),
          ],
    recent_window: null,
    charts: null,
    example_posts: [1, 2, 3].map((n) => ({
      post_id: `${track.id}-p${n}`,
      url: "https://www.tiktok.com/",
      created_date: `2026-12-0${n + 3}`,
      views: 1_200_000 / n,
      creator_bucket: n === 1 ? ("<10k" as const) : n === 2 ? ("10k-50k" as const) : ("50k-500k" as const),
    })),
  };
}

export function radarExemplu(tracks: Track[]): RadarItem[] {
  return tracks.map((t, i) => {
    const d = detail(t, i);
    const item: RadarItem = {
      track_id: d.track_id, title: d.title, artist: d.artist, year: d.year, status: d.status, alerts: d.alerts,
      early_score: d.early_score, anomaly_z: d.anomaly_z, sounds_count: d.sounds_count, total_videos: d.total_videos,
      unofficial_share: d.unofficial_share, sparkline: d.sparkline, data_as_of: d.data_as_of, charts: null,
    };
    return item;
  });
}

export function radarDetailExemplu(tracks: Track[], id: string): RadarDetail | null {
  const i = tracks.findIndex((t) => t.id === id);
  return i < 0 ? null : detail(tracks[i], i);
}

export function planExemplu(trackId: string): ActionPlan {
  return {
    track_id: trackId,
    headline: "[EXEMPLU] Fanii au mutat piesa pe un sunet sped-up: urcați versiunea oficială acum.",
    situation:
      "[EXEMPLU] În ultimele două săptămâni, clipurile noi au sărit de trei ori peste ritmul normal al piesei. Cele mai multe sunt pe un sunet sped-up urcat de un fan, nu pe cel oficial.",
    actions: [
      { who: "label", what: "Urcă versiunea oficială sped-up pe TikTok și cere creditarea sunetului de fan", when: "în 48h" },
      { who: "artist", what: "Clip propriu pe sunetul care crește, în formatul folosit de fani", when: "săptămâna asta" },
      { who: "marketing", what: "Mută bugetul de promovare de pe single-ul nou pe această piesă", when: "acum" },
    ],
    artist_video: {
      idea: "[EXEMPLU] Artistul reia formatul fanilor în studio, cu versiunea sped-up.",
      hook: "[EXEMPLU] „Ați accelerat-o voi, acum o cânt eu așa.”",
    },
    sound_to_push: "[EXEMPLU] Versiunea sped-up: are 14 clipuri noi în două săptămâni, față de 3 pe cea oficială.",
    risks: "[EXEMPLU] Eșantion mic de clipuri; trendul poate rămâne local dacă nu apare și în afara României.",
    generated_by_ai: true,
    cached: true,
  };
}
