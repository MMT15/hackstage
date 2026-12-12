import type { Metadata } from "next";
import Link from "next/link";
import { DocPage } from "@/components/doc-page";

export const metadata: Metadata = { title: "Termeni și condiții · Trend Radar" };

export default function TermsPage() {
  return (
    <DocPage
      eyebrow="Legal"
      title="Termeni și condiții"
      updated="12 decembrie 2026"
      sections={[
        {
          id: "despre",
          title: "Despre serviciu",
          body: (
            <p>
              Trend Radar identifică trenduri muzicale aflate la început pe TikTok și generează brief-uri de conținut
              pentru artiști și echipe de marketing. Serviciul este un prototip demonstrativ, realizat de echipa
              Trend Radar la HACKSTAGE 2026.
            </p>
          ),
        },
        {
          id: "fara-garantii",
          title: "Fără garanții de rezultat",
          body: (
            <>
              <p>
                Scorul early și alertele sunt estimări statistice, nu predicții sigure. Un trend semnalat poate să nu
                explodeze, iar unul nesemnalat poate deveni viral.
              </p>
              <p>
                Cifrele din backtest sunt calculate pe date istorice și pe un eșantion de clipuri (cele mai populare
                clipuri servite de TikTok), nu pe toate clipurile. Rezultatele trecute nu garantează rezultate viitoare.
              </p>
            </>
          ),
        },
        {
          id: "ai",
          title: "Conținut generat cu AI",
          body: (
            <p>
              Brief-urile și explicațiile sunt generate cu AI și sunt etichetate ca atare. Sunt propuneri de pornire:
              verifică-le înainte de publicare, inclusiv drepturile asupra muzicii, imaginilor și mărcilor folosite.
              Detalii în <Link href="/transparenta-ai">Transparență AI</Link>.
            </p>
          ),
        },
        {
          id: "utilizare",
          title: "Utilizare acceptabilă",
          body: (
            <>
              <p>Te angajezi să nu folosești Trend Radar pentru:</p>
              <ul>
                <li>a identifica, urmări sau contacta creatori individuali fără acordul lor;</li>
                <li>a crea conținut care imită vocea sau chipul unor persoane reale fără permisiune;</li>
                <li>a încălca termenii TikTok, Google sau Wikipedia.</li>
              </ul>
            </>
          ),
        },
        {
          id: "proprietate",
          title: "Proprietate intelectuală",
          body: (
            <p>
              Codul și designul Trend Radar aparțin echipei. Numele pieselor, ale artiștilor și clipurile afișate
              aparțin titularilor lor și sunt folosite doar pentru analiză și exemplificare. Bibliotecile open-source
              folosite sunt listate în declarația proiectului, conform licențelor lor.
            </p>
          ),
        },
        {
          id: "contact",
          title: "Contact",
          body: <p>Pentru întrebări despre prototip, contactează echipa Trend Radar la standul HACKSTAGE.</p>,
        },
      ]}
    />
  );
}
