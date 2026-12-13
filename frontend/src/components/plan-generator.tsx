"use client";

import { useRef, useState } from "react";
import { AlertTriangle, Loader2, Megaphone, Music2, RefreshCw, User, Video, Wand2 } from "lucide-react";
import { AiLabel } from "@/components/ai-label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PlanError, partialPlan, streamPlan } from "@/lib/plan-stream";
import type { ActionPlan, PlanAction } from "@/lib/types";

const WHO: Record<PlanAction["who"], { label: string; icon: typeof User }> = {
  label: { label: "Label", icon: Music2 },
  artist: { label: "Artist", icon: User },
  marketing: { label: "Marketing", icon: Megaphone },
};

export function PlanGenerator({
  trackId,
  disabled,
  initialPlan = null,
}: {
  trackId: string;
  disabled?: boolean;
  /** Planul deja generat (din cache), afișat direct, fără clic. */
  initialPlan?: ActionPlan | null;
}) {
  const [plan, setPlan] = useState<Partial<ActionPlan> | null>(initialPlan);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  async function generate(fresh = false) {
    setLoading(true);
    setError(null);
    setPlan(null);
    setText("");
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      setPlan(await streamPlan(trackId, setText, { signal: ctrl.signal, fresh }));
    } catch (e) {
      if (ctrl.signal.aborted) return;
      setError(e instanceof PlanError ? e.message : "Nu am putut genera planul.");
    } finally {
      if (abortRef.current === ctrl) setLoading(false);
    }
  }

  const shown = plan ?? (text ? partialPlan(text) : null);

  return (
    <Card className="ring-chart-4/25">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle className="flex items-center gap-2 text-xl">
            <Wand2 className="size-5 text-chart-4" /> Planul de acțiune pentru label
          </CardTitle>
          <div className="flex gap-2">
            <Button onClick={() => generate()} disabled={disabled || loading}>
              {loading ? <Loader2 className="animate-spin" /> : <Wand2 />}
              {loading ? "Se scrie…" : "Generează planul"}
            </Button>
            {plan && !loading && (
              <Button variant="outline" onClick={() => generate(true)}>
                <RefreshCw /> Altă variantă
              </Button>
            )}
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          Radarul arată dovezile; planul propune pașii. Decizia rămâne la voi.
        </p>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {disabled && !shown && (
          <p className="text-sm text-muted-foreground">Planul se poate genera după ce colectăm datele piesei.</p>
        )}
        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" />
            <span>{error}</span>
          </div>
        )}
        {loading && !text && (
          <div className="flex flex-col gap-3">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        )}
        {shown && (
          <>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <p className="text-lg font-medium text-balance">{shown.headline ?? "…"}</p>
              <AiLabel cached={plan?.cached} />
            </div>
            {shown.situation && <p className="text-muted-foreground">{shown.situation}</p>}
            {shown.actions && shown.actions.length > 0 && (
              <ol className="flex flex-col gap-2">
                {shown.actions.map((a, i) => {
                  const W = WHO[a.who] ?? WHO.label;
                  return (
                    <li key={i} className="flex items-start gap-3 rounded-lg bg-muted/50 p-3">
                      <span className="flex w-24 shrink-0 items-center gap-1.5 text-xs font-medium text-radar">
                        <W.icon className="size-3.5" /> {W.label}
                      </span>
                      <span className="flex-1">{a.what}</span>
                      <span className="shrink-0 font-mono text-xs text-gold">{a.when}</span>
                    </li>
                  );
                })}
              </ol>
            )}
            {shown.artist_video && (
              <div className="rounded-lg border p-3">
                <div className="mb-1 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <Video className="size-3.5" /> Clipul artistului
                </div>
                <p>{shown.artist_video.idea}</p>
                <p className="mt-1 text-sm text-muted-foreground">Hook (primele 3 secunde): {shown.artist_video.hook}</p>
              </div>
            )}
            {shown.sound_to_push && (
              <p className="text-sm">
                <span className="text-muted-foreground">Sunetul de promovat: </span>
                {shown.sound_to_push}
              </p>
            )}
            {shown.risks && (
              <p className="text-sm">
                <span className="text-muted-foreground">Riscuri: </span>
                {shown.risks}
              </p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
