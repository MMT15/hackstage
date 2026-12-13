"use client";

// Planul de acțiune pentru label (POST /plan/stream, D19): ce urcă label-ul, ce filmează artistul,
// unde se mută bugetul. Generat cu AI, deci etichetat; decizia rămâne la om.

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Loader2, RefreshCw, Wand2 } from "lucide-react";
import { AiLabel } from "@/components/ai-label";
import { PlanError, partialPlan, streamPlan } from "@/lib/plan-stream";
import type { ActionPlan, PlanAction } from "@/lib/types";

const WHO: Record<PlanAction["who"], string> = {
  label: "Label",
  artist: "Artist",
  marketing: "Marketing",
};

export function PlanPanel({ trackId, title }: { trackId: string; title: string }) {
  const [plan, setPlan] = useState<ActionPlan | null>(null);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<PlanError | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  async function generate(fresh = false) {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setLoading(true);
    setError(null);
    setPlan(null);
    setText("");
    try {
      setPlan(await streamPlan(trackId, setText, { signal: ctrl.signal, fresh }));
    } catch (e) {
      if (ctrl.signal.aborted) return;
      setError(e instanceof PlanError ? e : new PlanError(0, "Nu am putut genera planul."));
    } finally {
      if (abortRef.current === ctrl) setLoading(false);
    }
  }

  const shown: Partial<ActionPlan> | null = plan ?? (text ? partialPlan(text) : null);

  return (
    <div className="plan-surface relative overflow-hidden rounded-[2rem] border border-border p-6 sm:p-10">
      <AnimatePresence mode="wait" initial={false}>
        {!shown && !loading && !error ? (
          <motion.div
            key="idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-start gap-6 sm:flex-row sm:items-end sm:justify-between"
          >
            <div className="max-w-xl">
              <h3 className="display text-[clamp(1.8rem,3.6vw,2.8rem)]">Ce face label-ul acum?</h3>
              <p className="mt-3 text-lg text-muted-foreground text-pretty">
                Un plan pe trei roluri pentru „{title}”, scris de AI din cifrele de mai sus: ce sunet urcați, ce
                filmează artistul și unde mutați bugetul.
              </p>
            </div>
            <button
              onClick={() => generate()}
              className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-foreground px-6 py-3.5 font-medium text-background transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-radar"
            >
              <Wand2 className="size-4 transition-transform group-hover:rotate-12" />
              Generează planul
            </button>
          </motion.div>
        ) : error ? (
          <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-start gap-4">
            <h3 className="text-2xl font-semibold">Planul nu s-a generat</h3>
            <p className="max-w-xl text-muted-foreground">{error.message}</p>
            <button onClick={() => generate()} className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 hover:bg-foreground/5">
              <RefreshCw className="size-4" /> Încearcă din nou
            </button>
          </motion.div>
        ) : (
          <motion.div key="plan" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col gap-10">
            <div className="flex flex-wrap items-center gap-3">
              <AiLabel cached={plan?.cached} />
              {loading && (
                <span className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" /> se scrie planul…
                </span>
              )}
            </div>

            {shown?.headline ? (
              <p className="display max-w-4xl text-[clamp(1.7rem,3.8vw,3rem)] text-balance">{shown.headline}</p>
            ) : (
              <div className="h-24 max-w-3xl animate-pulse rounded-2xl bg-foreground/5" />
            )}

            {shown?.situation && (
              <p className="max-w-3xl text-lg leading-relaxed text-muted-foreground text-pretty">{shown.situation}</p>
            )}

            {!!shown?.actions?.length && (
              <ol className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-3">
                {shown.actions.map((a, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col gap-3 bg-background p-5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-medium">{WHO[a.who] ?? a.who}</span>
                      <span className="rounded-full bg-radar/12 px-2.5 py-0.5 text-sm text-radar">{a.when}</span>
                    </div>
                    <p className="text-pretty">{a.what}</p>
                  </motion.li>
                ))}
              </ol>
            )}

            {(shown?.artist_video?.idea || shown?.sound_to_push) && (
              <div className="grid gap-8 md:grid-cols-2">
                {shown?.artist_video?.idea && (
                  <div>
                    <h4 className="text-sm text-muted-foreground">Clipul artistului</h4>
                    <p className="mt-2 text-lg text-pretty">{shown.artist_video.idea}</p>
                    {shown.artist_video.hook && (
                      <p className="mt-3 border-l-2 border-radar pl-4 text-lg italic text-foreground/90">{shown.artist_video.hook}</p>
                    )}
                  </div>
                )}
                {shown?.sound_to_push && (
                  <div>
                    <h4 className="text-sm text-muted-foreground">Sunetul de promovat</h4>
                    <p className="mt-2 text-lg text-pretty">{shown.sound_to_push}</p>
                  </div>
                )}
              </div>
            )}

            {shown?.risks && (
              <p className="max-w-3xl text-muted-foreground">
                <span className="text-foreground">Riscuri: </span>
                {shown.risks}
              </p>
            )}

            {plan && !loading && (
              <div className="flex flex-wrap items-center gap-4 border-t border-border pt-6 text-sm text-muted-foreground">
                <button
                  onClick={() => generate(true)}
                  className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-foreground hover:bg-foreground/5"
                >
                  <RefreshCw className="size-4" /> Altă variantă
                </button>
                Decizia rămâne la voi: planul e o propunere pornită din date, nu o garanție.
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
