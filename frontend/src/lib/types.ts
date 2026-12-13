// Tipuri după contractul din shared/api.md. Orice schimbare se face întâi acolo.

export type TrendStatus = "golden_window" | "rising" | "peaked";

export interface SparkPoint {
  date: string; // YYYY-MM-DD, începutul săptămânii (duminică)
  value: number; // clipuri virale pe săptămână
}

export interface TrendSummary {
  id: string;
  name: string;
  artist: string;
  platforms: string[];
  status: TrendStatus;
  early_score: number; // 0–100
  alert_date: string | null;
  peak_date: string | null;
  lead_time_days: number | null;
  sounds_count: number;
  total_videos: number;
  sparkline: SparkPoint[];
}

export type SoundKind =
  | "official"
  | "original_sound"
  | "remix"
  | "other_language"
  | "other";

export interface Sound {
  sound_id: string;
  title: string;
  author: string;
  kind: SoundKind;
  created_date: string;
  videos: number;
  is_early: boolean;
}

export interface TimelinePoint {
  week: string;
  viral_clips: number;
  small_creator_clips: number;
  clip_views: number;
  early_score: number;
  google_trends: number | null;
  wikipedia_views: number | null;
}

export interface Signal {
  key: string;
  label: string;
  value: string;
  date: string;
  weight: number;
}

export type CreatorBucket = "<10k" | "10k-50k" | "50k-500k" | "500k+";

export interface ExamplePost {
  post_id: string;
  url: string;
  created_date: string;
  views: number;
  creator_bucket: CreatorBucket;
}

/** Text liber, cu regiunea, de ex. "Google Trends (mondial) + Wikipedia" sau "Google Trends (România)". */
export type PeakSource = string | null;

export interface TrendDetail extends TrendSummary {
  explanation: string | null;
  peak_source: PeakSource;
  sounds: Sound[];
  timeline: TimelinePoint[];
  signals: Signal[];
  example_posts: ExamplePost[];
}

export interface BacktestPoint {
  week: string;
  early_score: number;
  google_trends: number | null;
  wikipedia_views: number | null;
}

export interface LagCorrelation {
  lag_weeks: number;
  google_r: number | null;
  wikipedia_r: number | null;
}

export interface Backtest {
  trend_id: string;
  alert_date: string | null;
  peak_date: string | null;
  peak_source: PeakSource;
  lead_time_days: number | null;
  threshold: number;
  series: BacktestPoint[];
  lag_correlation: LagCorrelation[];
  notes: string;
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  genre: string;
  mood: string | null; // gol dacă nu e sigur: AI-ul primește exact ce scriem
  bpm: number | null;
  youtube_url: string | null;
  year?: number;
}

// ---------- Radarul catalogului (D19, shared/api.md) ----------
export type AlertType = "A" | "B" | "C";

export interface RadarAlert {
  type: AlertType;
  label: string;
  date: string;
}

export interface RadarItem {
  track_id: string;
  title: string;
  artist: string;
  year: number | null;
  status: "alert" | "watch" | "quiet" | "no_data";
  alerts: RadarAlert[];
  early_score: number | null;
  anomaly_z: number | null;
  sounds_count: number;
  total_videos: number;
  unofficial_share: number | null;
  sparkline: { date: string; value: number }[];
  data_as_of: string;
}

export interface RadarSound {
  sound_id: string;
  title: string;
  author: string;
  kind: SoundKind;
  is_official: boolean;
  created_date: string;
  videos: number;
  recent_clips: number; // clipuri în ultimele 2 săptămâni (din eșantion)
}

export interface RadarWeek {
  week: string;
  clips: number;
  small_creator_clips: number;
  clip_views: number;
  expected_clips: number | null; // ritmul normal învățat (ML)
  anomaly_z: number | null;
  early_score: number | null;
}

export interface RadarDetail extends RadarItem {
  explanation: string | null;
  sounds: RadarSound[];
  timeline: RadarWeek[];
  signals: Signal[];
  example_posts: ExamplePost[];
}

export interface PlanAction {
  who: "label" | "artist" | "marketing";
  what: string;
  when: string;
}

export interface ActionPlan {
  track_id: string;
  headline: string;
  situation: string;
  actions: PlanAction[];
  artist_video: { idea: string; hook: string };
  sound_to_push: string;
  risks: string;
  generated_by_ai: boolean;
  cached: boolean;
}

export interface BriefRequest {
  trend_id: string;
  track_id: string;
}

export interface ScriptBeat {
  time: string;
  shot: string;
  on_screen_text: string;
}

export interface Brief {
  trend_id: string;
  track_id: string;
  video_idea: string;
  hook: string;
  script: ScriptBeat[];
  sound_usage: string;
  hashtags: string[];
  why_now: string;
  risks: string;
  generated_by_ai: boolean;
  cached: boolean;
}
