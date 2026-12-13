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
  /** D19: doar trendurile pe piese Global Records apar în produs. */
  global_records?: boolean;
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
  genre: string | null;
  year?: number | null;
  release_date?: string | null;
  mood: string | null; // gol dacă nu e sigur: AI-ul primește exact ce scriem
  bpm: number | null;
  youtube_url: string | null;
}

// ---------- Radarul catalogului (D19, shared/api.md) ----------
/** Elementul din GET /radar (prima pagină). Același obiect ca RadarSummary. */
export type RadarItem = RadarSummary;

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

/** Grup de control (data/processed/control.json): sunete care n-au explodat, același scor și prag. */
export interface ControlResult {
  id: string;
  name: string;
  song_trend: string;
  sound_total_videos: number;
  clips: number;
  max_early_score: number;
  threshold: number;
  alert: string | null;
  false_alarm: boolean;
  /** Scorul pe săptămâni, dacă pipeline-ul îl exportă (pentru replay). */
  timeline?: { week: string; early_score: number; google_trends?: number | null }[];
}

// ---------- Radarul catalogului (D19) ----------

export type AlertType = "A" | "B" | "C";
export type RadarStatus = "alert" | "watch" | "quiet" | "no_data";

export interface RadarAlert {
  type: AlertType;
  label: string;
  date: string;
  /** De unde vine alerta: TikTok sau topul Spotify România (D23). */
  source?: "tiktok" | "spotify_ro" | "youtube_ro";
}

/** Topul zilnic Spotify România (kworb.net), cu label-ul verificat din linia ℗ (iTunes). */
export interface SpotifyChart {
  pos: number;
  pos_change: string;
  days: number | null;
  peak: number | null;
  streams: number | null;
  streams_change: number | null;
  streams_7d: number | null;
  streams_7d_change: number | null;
  /** Creștere săptămână/săptămână din istoricul zilnic; null dacă piesa n-a stat în top toate zilele. */
  growth_7d: number | null;
  growth_complete?: boolean;
  total: number | null;
  spotify_id: string;
  label: string;
  weekly: { pos: number; pos_change: string; weeks: number | null; peak: number | null; streams: number | null; streams_change: number | null } | null;
  /** Istoricul Spotify RO (kworb): zilnic ~30 de zile și săptămânal de la lansare, cu ritmul normal învățat. */
  history_daily?: StreamPoint[];
  history_weekly?: StreamPoint[];
}

/** Topul săptămânal YouTube România (kworb.net). */
export interface YouTubeChart {
  pos: number;
  pos_change: string;
  weeks: number | null;
  peak: number | null;
  views: number | null;
  views_change: number | null;
  growth_7d: number | null;
  label: string;
}

export interface StreamPoint {
  date: string;
  pos: number | null;
  streams: number;
  expected: number;
}

export interface RadarSummary {
  track_id: string;
  title: string;
  artist: string;
  year: number | null;
  status: RadarStatus;
  alerts: RadarAlert[];
  early_score: number;
  anomaly_z: number | null;
  sounds_count: number;
  total_videos: number;
  unofficial_share: number | null;
  sparkline: SparkPoint[];
  data_as_of: string | null;
  charts: { spotify_ro?: SpotifyChart; youtube_ro?: YouTubeChart } | null;
  /** „spotify_ro” dacă piesa a fost găsită automat în top (D23). */
  discovered?: string | null;
}

export interface RadarSound {
  sound_id: string;
  title: string;
  author: string;
  kind: SoundKind;
  is_official: boolean;
  created_date: string | null;
  videos: number | null;
  recent_clips: number;
}

export interface RadarWeek {
  week: string;
  clips: number;
  small_creator_clips: number;
  clip_views: number;
  expected_clips: number;
  anomaly_z: number | null;
  early_score: number;
}

/** Fereastra recentă (D21): cele mai noi clipuri găsite la căutarea piesei. */
export interface RecentWindow {
  clips: number;
  official_clips: number;
  unofficial_clips: number;
  window_days: number;
  searched: number;
  ro_share: number | null;
}

export interface RadarDetail extends RadarSummary {
  recent_window: RecentWindow | null;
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
