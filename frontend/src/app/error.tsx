"use client";

import { useEffect } from "react";
import { RotateCw, ServerCrash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { API_URL } from "@/lib/api";

/** Eroare la încărcarea datelor (de obicei: backend-ul nu răspunde). */
export default function ErrorPage({ error, retry }: { error: Error; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center gap-5 py-16 text-center">
      <ServerCrash className="size-10 text-gold" />
      <div className="flex max-w-md flex-col gap-2">
        <h1 className="text-2xl font-semibold">Radarul a pierdut semnalul</h1>
        <p className="text-muted-foreground">
          Nu am putut încărca datele{API_URL ? ` de la ${API_URL}` : ""}. Verifică dacă backend-ul rulează, apoi
          încearcă din nou.
        </p>
        <p className="font-mono text-xs text-muted-foreground/70">{error.message}</p>
      </div>
      <Button variant="outline" onClick={() => retry()}>
        <RotateCw /> Încearcă din nou
      </Button>
    </div>
  );
}
