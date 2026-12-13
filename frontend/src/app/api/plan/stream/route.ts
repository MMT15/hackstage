// Proxy pentru POST /plan/stream (shared/api.md, D19). Același format SSE ca brief-ul.
// Fără NEXT_PUBLIC_API_URL, simulăm stream-ul din exemplul `POST /plan` din mock (marcat [EXEMPLU]).

import mock from "@shared/mock_trends.json";
import { API_URL, USING_MOCK } from "@/lib/api";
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
  if (USING_MOCK) return mockStream(req.track_id);

  let upstream: Response;
  try {
    upstream = await fetch(`${API_URL}/plan/stream${fresh ? "?fresh=true" : ""}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ track_id: req.track_id }),
      signal: request.signal,
    });
  } catch {
    return Response.json({ detail: "Backend-ul nu răspunde." }, { status: 502 });
  }
  if (!upstream.ok || !upstream.body) {
    const body = await upstream.json().catch(() => ({}));
    return Response.json({ detail: body.detail ?? `Eroare ${upstream.status} la plan.` }, { status: upstream.status });
  }
  return new Response(upstream.body, { headers: SSE_HEADERS });
}

function mockStream(trackId: string) {
  const example = (mock as Record<string, unknown>)["POST /plan"] as ActionPlan | undefined;
  if (!example) return Response.json({ detail: "Mock-ul nu are un exemplu de plan." }, { status: 404 });
  const plan: ActionPlan = { ...example, track_id: trackId };
  const text = JSON.stringify(plan, null, 2);
  const enc = new TextEncoder();
  const send = (c: ReadableStreamDefaultController, data: unknown) =>
    c.enqueue(enc.encode(`data: ${JSON.stringify(data)}\n\n`));
  const stream = new ReadableStream({
    async start(c) {
      await sleep(350);
      for (let i = 0; i < text.length; i += 14) {
        send(c, { delta: text.slice(i, i + 14) });
        await sleep(15);
      }
      send(c, { done: true, plan });
      c.close();
    },
  });
  return new Response(stream, { headers: SSE_HEADERS });
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
