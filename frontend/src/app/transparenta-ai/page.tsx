import type { Metadata } from "next";
import Link from "next/link";
import { AiLabel } from "@/components/ai-label";
import { DocPage } from "@/components/doc-page";

export const metadata: Metadata = { title: "Transparență AI · Trend Radar" };

export default function AiTransparencyPage() {
  return (
    <DocPage
      eyebrow="Transparență"
      title="Cum folosim AI-ul"
      updated="12 decembrie 2026"
      prototypeNote={false}
      intro="Detecția trendurilor e o formulă matematică. AI-ul intervine doar unde ajută un om să acționeze: explică trendul și scrie brief-ul."
      sections={[
        {
          id: "ce-face",
          title: "Ce face AI-ul",
          body: (
            <ul>
              <li>
                <strong>Brief-ul de conținut</strong>: ideea de video, hook-ul, scriptul cadru cu cadru, hashtag-urile
                și riscurile, pentru o piesă și un trend alese de tine.
              </li>
              <li>
                <strong>Explicația trendului</strong>: un rezumat scurt despre ce e trendul și de ce crește, pe baza
                semnalelor calculate.
              </li>
            </ul>
          ),
        },
        {
          id: "ce-nu-face",
          title: "Ce nu face AI-ul",
          body: (
            <ul>
              <li>
                <strong>Nu calculează scorul</strong>. Scorul early e o formulă deterministă, descrisă în{" "}
                <Link href="/metodologie">Metodologie</Link>.
              </li>
              <li>
                <strong>Nu generează voci, chipuri sau video-uri</strong> cu persoane reale. Nu facem deepfake-uri.
              </li>
              <li>
                <strong>Nu primește date personale</strong>: fără username-uri, nume sau alte date care identifică
                creatori.
              </li>
            </ul>
          ),
        },
        {
          id: "model",
          title: "Modelul folosit",
          body: (
            <p>
              Folosim <strong>Claude Opus 5.5</strong> (Anthropic), prin API. Răspunsurile vin în format structurat și
              validat, ca să le putem afișa consecvent. Pentru demo păstrăm în cache câteva brief-uri, ca aplicația să
              funcționeze și fără rețea; acestea sunt marcate „din cache”.
            </p>
          ),
        },
        {
          id: "etichetare",
          title: "Etichetare",
          body: (
            <>
              <p>Tot conținutul generat cu AI este marcat vizibil în interfață:</p>
              <div className="flex flex-wrap gap-2">
                <AiLabel />
                <AiLabel cached />
              </div>
              <p>
                Brief-urile sunt propuneri. Decizia de a filma și publica rămâne la artist și la echipa lui.
              </p>
            </>
          ),
        },
        {
          id: "dezvoltare",
          title: "AI în dezvoltare",
          body: (
            <p>
              Prototipul a fost construit cu asistență AI (Claude Code), conform regulamentului HACKSTAGE. Lista
              completă a tool-urilor AI, a bibliotecilor și a dataset-urilor folosite este în declarația proiectului.
            </p>
          ),
        },
      ]}
    />
  );
}
