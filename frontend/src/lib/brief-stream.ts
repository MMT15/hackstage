// Citirea stream-ului de brief (SSE) în browser și extragerea câmpurilor pe măsură ce sosesc.
// Format (shared/api.md): data: {"delta": "…"} … apoi data: {"done": true, "brief": {…}}

import type { Brief, BriefRequest, ScriptBeat } from "./types";

type StreamEvent = { delta?: string; done?: boolean; brief?: Brief; error?: string; detail?: string };

export async function streamBrief(
  req: BriefRequest,
  onText: (fullText: string) => void,
  { signal, fresh = false }: { signal?: AbortSignal; fresh?: boolean } = {},
): Promise<Brief> {
  const res = await fetch(`/api/brief/stream${fresh ? "?fresh=true" : ""}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
    signal,
  });
  if (!res.ok || !res.body) {
    const body = await res.json().catch(() => ({}));
    throw new BriefError(res.status, body.detail ?? `Eroare ${res.status} la brief.`);
  }

  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  let text = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += value;
    const events = buffer.split(/\r?\n\r?\n/);
    buffer = events.pop() ?? "";
    for (const raw of events) {
      const data = raw
        .split(/\r?\n/)
        .filter((l) => l.startsWith("data:"))
        .map((l) => l.slice(5).trimStart())
        .join("\n");
      if (!data) continue;
      let ev: StreamEvent;
      try {
        ev = JSON.parse(data);
      } catch {
        continue;
      }
      if (ev.error || ev.detail) throw new BriefError(502, (ev.error ?? ev.detail)!);
      if (ev.delta) {
        text += ev.delta;
        onText(text);
      }
      if (ev.done && ev.brief) return ev.brief;
    }
  }
  throw new BriefError(502, "Stream-ul s-a oprit înainte de final.");
}

export class BriefError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

const STRING_KEYS = ["video_idea", "hook", "sound_usage", "why_now", "risks"] as const;

/** Ce se poate citi deja dintr-un JSON încă incomplet. Câmpurile neîncepute lipsesc. */
export function partialBrief(text: string): Partial<Brief> {
  const out: Partial<Brief> = {};
  for (const k of STRING_KEYS) {
    const m = text.match(new RegExp(`"${k}"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)`));
    if (m) out[k] = unescapeJson(m[1]);
  }
  const tags = text.match(/"hashtags"\s*:\s*\[([^\]]*)/);
  if (tags) out.hashtags = [...tags[1].matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((x) => unescapeJson(x[1]));
  const script = text.match(/"script"\s*:\s*\[([\s\S]*?)(?:\]|$)/);
  if (script) {
    out.script = [...script[1].matchAll(/\{[^{}]*\}/g)].flatMap((x) => {
      try {
        return [JSON.parse(x[0]) as ScriptBeat];
      } catch {
        return [];
      }
    });
  }
  return out;
}

function unescapeJson(s: string): string {
  const clean = s.replace(/\\u[0-9a-fA-F]{0,3}$|\\$/, ""); // escape tăiat la jumătate
  try {
    return JSON.parse(`"${clean}"`);
  } catch {
    return clean;
  }
}
