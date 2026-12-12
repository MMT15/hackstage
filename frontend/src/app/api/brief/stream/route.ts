// Proxy pentru POST /brief/stream (shared/api.md).
// Browserul vorbește doar cu Next.js, deci merge și din rețea (LAN), fără CORS.
// Fără NEXT_PUBLIC_API_URL, simulăm stream-ul din mock, cu același format SSE.

import mock from "@shared/mock_trends.json";
import { API_URL, USING_MOCK } from "@/lib/api";
import type { Brief, BriefRequest } from "@/lib/types";

const SSE_HEADERS = {
  "Content-Type": "text/event-stream; charset=utf-8",
  "Cache-Control": "no-cache, no-transform",
  Connection: "keep-alive",
};

export async function POST(request: Request) {
  const req = (await request.json().catch(() => null)) as BriefRequest | null;
  if (!req?.trend_id || !req?.track_id) {
    return Response.json({ detail: "Lipsește trend_id sau track_id." }, { status: 400 });
  }
  const fresh = new URL(request.url).searchParams.get("fresh") === "true";
  return USING_MOCK ? mockStream(req, fresh) : proxy(req, fresh, request.signal);
}

async function proxy(req: BriefRequest, fresh: boolean, signal: AbortSignal) {
  const qs = fresh ? "?fresh=true" : "";
  const init = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
    signal,
  };
  let upstream: Response;
  try {
    upstream = await fetch(`${API_URL}/brief/stream${qs}`, init);
  } catch {
    return Response.json({ detail: "Backend-ul nu răspunde." }, { status: 502 });
  }

  // Stream-ul nu e gata încă pe backend: cerem brief-ul întreg și îl trimitem ca un singur eveniment.
  if (upstream.status === 404 || upstream.status === 405) {
    const whole = await fetch(`${API_URL}/brief${qs}`, init).catch(() => null);
    if (!whole) return Response.json({ detail: "Backend-ul nu răspunde." }, { status: 502 });
    if (!whole.ok) return passError(whole);
    const brief = (await whole.json()) as Brief;
    return new Response(`data: ${JSON.stringify({ done: true, brief })}\n\n`, { headers: SSE_HEADERS });
  }
  if (!upstream.ok || !upstream.body) return passError(upstream);
  return new Response(upstream.body, { headers: SSE_HEADERS });
}

async function passError(res: Response) {
  const body = await res.json().catch(() => ({}));
  return Response.json({ detail: body.detail ?? `Eroare ${res.status} la brief.` }, { status: res.status });
}

function mockStream(req: BriefRequest, fresh: boolean) {
  const brief: Brief = {
    ...((mock as Record<string, unknown>)["POST /brief"] as Brief),
    ...req,
    ...(fresh && { cached: false }),
  };
  const text = JSON.stringify(brief, null, 2);
  const enc = new TextEncoder();
  const send = (c: ReadableStreamDefaultController, data: unknown) =>
    c.enqueue(enc.encode(`data: ${JSON.stringify(data)}\n\n`));

  const stream = new ReadableStream({
    async start(c) {
      await sleep(350); // „primul token”
      for (let i = 0; i < text.length; i += 14) {
        send(c, { delta: text.slice(i, i + 14) });
        await sleep(18);
      }
      send(c, { done: true, brief });
      c.close();
    },
  });
  return new Response(stream, { headers: SSE_HEADERS });
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
