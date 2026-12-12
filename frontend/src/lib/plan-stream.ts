// Citirea stream-ului planului de acțiune (SSE): data: {"delta": "…"} … apoi data: {"done": true, "plan": {…}}

import type { ActionPlan, PlanAction } from "./types";

type StreamEvent = { delta?: string; done?: boolean; plan?: ActionPlan; error?: string; detail?: string };

export class PlanError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function streamPlan(
  trackId: string,
  onText: (fullText: string) => void,
  { signal, fresh = false }: { signal?: AbortSignal; fresh?: boolean } = {},
): Promise<ActionPlan> {
  const res = await fetch(`/api/plan/stream${fresh ? "?fresh=true" : ""}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ track_id: trackId }),
    signal,
  });
  if (!res.ok || !res.body) {
    const body = await res.json().catch(() => ({}));
    throw new PlanError(res.status, body.detail ?? `Eroare ${res.status} la plan.`);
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
      if (ev.error || ev.detail) throw new PlanError(502, (ev.error ?? ev.detail)!);
      if (ev.delta) {
        text += ev.delta;
        onText(text);
      }
      if (ev.done && ev.plan) return ev.plan;
    }
  }
  throw new PlanError(502, "Stream-ul s-a oprit înainte de final.");
}

/** Ce se poate citi deja dintr-un JSON încă incomplet. */
export function partialPlan(text: string): Partial<ActionPlan> {
  const out: Partial<ActionPlan> = {};
  for (const k of ["headline", "situation", "sound_to_push", "risks"] as const) {
    const m = text.match(new RegExp(`"${k}"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)`));
    if (m) out[k] = unescapeJson(m[1]);
  }
  const actions = text.match(/"actions"\s*:\s*\[([\s\S]*?)(?:\]|$)/);
  if (actions) {
    out.actions = [...actions[1].matchAll(/\{[^{}]*\}/g)].flatMap((x) => {
      try {
        return [JSON.parse(x[0]) as PlanAction];
      } catch {
        return [];
      }
    });
  }
  const video = text.match(/"artist_video"\s*:\s*(\{[^{}]*\})/);
  if (video) {
    try {
      out.artist_video = JSON.parse(video[1]);
    } catch {
      /* încă incomplet */
    }
  }
  return out;
}

function unescapeJson(s: string): string {
  const clean = s.replace(/\\u[0-9a-fA-F]{0,3}$|\\$/, "");
  try {
    return JSON.parse(`"${clean}"`);
  } catch {
    return clean;
  }
}
