// Proxy pentru POST /plan/stream (shared/api.md, D19). Același format SSE ca /brief/stream.
// Dacă backend-ul nu are încă stream-ul, cerem POST /plan întreg; dacă n-are nici asta,
// cu NEXT_PUBLIC_RADAR_EXEMPLU=1 simulăm stream-ul din planul de exemplu.

import mock from "@shared/mock_trends.json";
import { API_URL, USING_MOCK } from "@/lib/api";
import { RADAR_EXEMPLU, planExemplu } from "@/lib/radar-exemplu";
import type { ActionPlan } from "@/lib/types";

const SSE_HEADERS = {
  "Content-Type": "text/event-stream; charset=utf-8",
  "Cache-Control": "no-cache, no-transform",
  Connection: "keep-alive",
};

export async function POST(request: Request) {
  const req = (await request.json().catch(() => null)) as { track_id?: string } | null;
  if (!req?.track_id) return Response.json({ detail: "Lipsește track_id." }, { status: 400 });
  const fresh = new URL(request.url).searchParams.get("fresh") === "true";

  if (!USING_MOCK) {
    const res = await proxy(req.track_id, fresh, request.signal);
    if (res) return res;
  } else {
    const plan = (mock as Record<string, unknown>)["POST /plan"] as ActionPlan | undefined;
    if (plan) return fakeStream({ ...plan, track_id: req.track_id });
  }
  if (RADAR_EXEMPLU) return fakeStream({ ...planExemplu(req.track_id), ...(fresh && { cached: false }) });
  return Response.json({ detail: "Planul de acțiune nu e gata încă pe backend." }, { status: 404 });
}

/** `null` = backend-ul n-are încă endpoint-ul de plan. */
async function proxy(trackId: string, fresh: boolean, signal: AbortSignal): Promise<Response | null> {
  const qs = fresh ? "?fresh=true" : "";
  const init = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ track_id: trackId }),
    signal,
  };
  let upstream: Response;
  try {
    upstream = await fetch(`${API_URL}/plan/stream${qs}`, init);
  } catch {
    return Response.json({ detail: "Backend-ul nu răspunde." }, { status: 502 });
  }
  if (upstream.ok && upstream.body) return new Response(upstream.body, { headers: SSE_HEADERS });
  if (upstream.status !== 404 && upstream.status !== 405) return passError(upstream);

  const whole = await fetch(`${API_URL}/plan${qs}`, init).catch(() => null);
  if (!whole) return Response.json({ detail: "Backend-ul nu răspunde." }, { status: 502 });
  if (whole.status === 405) return null;
  if (whole.status === 404) {
    // 404 poate fi „piesă inexistentă” (contract) sau „endpoint inexistent” (FastAPI: {"detail": "Not Found"}).
    const body = await whole.clone().json().catch(() => ({}));
    if (body.detail === "Not Found") return null;
    return passError(whole);
  }
  if (!whole.ok) return passError(whole);
  const plan = (await whole.json()) as ActionPlan;
  return new Response(`data: ${JSON.stringify({ done: true, plan })}\n\n`, { headers: SSE_HEADERS });
}

async function passError(res: Response) {
  const body = await res.json().catch(() => ({}));
  return Response.json({ detail: body.detail ?? `Eroare ${res.status} la planul de acțiune.` }, { status: res.status });
}

function fakeStream(plan: ActionPlan) {
  const text = JSON.stringify(plan, null, 2);
  const enc = new TextEncoder();
  const send = (c: ReadableStreamDefaultController, data: unknown) =>
    c.enqueue(enc.encode(`data: ${JSON.stringify(data)}\n\n`));
  const stream = new ReadableStream({
    async start(c) {
      await sleep(400);
      for (let i = 0; i < text.length; i += 12) {
        send(c, { delta: text.slice(i, i + 12) });
        await sleep(16);
      }
      send(c, { done: true, plan });
      c.close();
    },
  });
  return new Response(stream, { headers: SSE_HEADERS });
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
