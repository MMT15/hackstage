import type { Metadata } from "next";
import Link from "next/link";
import { DocPage } from "@/components/doc-page";

export const metadata: Metadata = { title: "Politica de confidențialitate · Trend Radar" };

export default function PrivacyPage() {
  return (
    <DocPage
      eyebrow="Legal"
      title="Politica de confidențialitate"
      updated="12 decembrie 2026"
      intro="Pe scurt: analizăm trenduri, nu oameni. Nu stocăm username-uri, nu trimitem date personale către modele AI și nu avem conturi de utilizator."
      sections={[
        {
          id: "ce-date",
          title: "Ce date prelucrăm",
          body: (
            <>
              <p>Trend Radar lucrează cu date agregate despre conținut public:</p>
              <ul>
                <li>
                  <strong>Clipuri publice TikTok</strong>: ID-ul clipului, sunetul folosit, data publicării, numărul
                  de views și mărimea aproximativă a contului (de exemplu „sub 10k followeri”).
                </li>
                <li>
                  <strong>Interes public agregat</strong>: indicele Google Trends și numărul de vizualizări ale
                  paginilor Wikipedia, la nivel de săptămână.
                </li>
                <li>
                  <strong>Catalogul de piese</strong>: titlu, artist, gen, BPM, pentru generarea brief-urilor.
                </li>
              </ul>
            </>
          ),
        },
        {
          id: "anonimizare",
          title: "Anonimizarea creatorilor",
          body: (
            <>
              <p>
                Username-urile creatorilor nu sunt stocate. La import le înlocuim cu un identificator calculat
                printr-o funcție hash cu sare (<em>salted hash</em>), care ne permite să numărăm creatorii distincți
                fără să știm cine sunt.
              </p>
              <p>
                În interfață afișăm doar intervalul de followeri al contului. Când arătăm un clip, îl încărcăm prin
                player-ul oficial TikTok, din sursa originală, în condițiile TikTok.
              </p>
            </>
          ),
        },
        {
          id: "ai",
          title: "Date trimise către AI",
          body: (
            <p>
              Pentru brief-uri și explicații trimitem modelului AI doar date agregate (curba trendului, semnalele,
              informații despre piesă). Nu trimitem username-uri, nume reale sau alte date personale. Detalii în{" "}
              <Link href="/transparenta-ai">Transparență AI</Link>.
            </p>
          ),
        },
        {
          id: "vizitatori",
          title: "Datele vizitatorilor",
          body: (
            <p>
              Prototipul nu are conturi, formulare de înregistrare, analytics sau pixeli de publicitate. Serverul
              poate păstra temporar jurnale tehnice standard (adresa IP, ora cererii) pentru funcționare și securitate.
              Vezi și <Link href="/cookie-uri">Politica de cookie-uri</Link>.
            </p>
          ),
        },
        {
          id: "pastrare",
          title: "Cât păstrăm datele",
          body: (
            <p>
              Datele colectate pentru prototip sunt folosite doar pe durata hackathonului și pentru evaluarea
              proiectului. Datele primite de la organizator sau de la parteneri sunt tratate confidențial și șterse
              după eveniment, conform regulamentului HACKSTAGE.
            </p>
          ),
        },
        {
          id: "drepturi",
          title: "Drepturile tale",
          body: (
            <p>
              Conform GDPR, ai dreptul de acces, rectificare, ștergere, restricționare și opoziție. Dacă ești creator
              și crezi că un clip de-al tău apare în exemple, ne poți cere să-l eliminăm. Ai și dreptul de a depune o
              plângere la ANSPDCP (dataprotection.ro).
            </p>
          ),
        },
      ]}
    />
  );
}
