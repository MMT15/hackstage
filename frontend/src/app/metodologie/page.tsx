import type { Metadata } from "next";
import Link from "next/link";
import { DocPage } from "@/components/doc-page";

export const metadata: Metadata = { title: "Metodologie · Trend Radar" };

// Ponderile și pragurile sunt cele din backend/pipeline/build.py (WEIGHTS, THRESHOLD, BREAKOUT_*).
// Dacă Pista A le schimbă, actualizăm și aici.
const SIGNALS = [
  {
    weight: 35,
    name: "Creator mic cu milioane de views",
    rule: "Clipuri de la conturi cu sub 10.000 de followeri care trec de 1 milion de views. Două astfel de clipuri într-o săptămână dau semnalul maxim.",
    why: "Când un cont mic explodează, algoritmul împinge sunetul, nu creatorul. E primul semn de trend.",
  },
  {
    weight: 30,
    name: "Accelerare",
    rule: "Clipurile virale din săptămâna curentă, comparate cu media ultimelor două săptămâni. Un salt de +10 clipuri dă semnalul maxim.",
    why: "Măsurăm viteza de creștere, nu volumul. Un trend mare, dar plat, nu mai e devreme.",
  },
  {
    weight: 20,
    name: "Înaintea sunetului oficial",
    rule: "Clipuri pe un sunet vechi sau neoficial, apărute înainte ca sunetul oficial principal să existe.",
    why: "Trendurile organice pornesc des pe re-upload-uri și sped-up-uri, înainte ca label-ul să reacționeze.",
  },
  {
    weight: 15,
    name: "Atenția publică încă mică",
    rule: "Inversul indicelui Google Trends din aceeași săptămână (100 − indice). Fără curbă Google, semnalul e neutru.",
    why: "Dacă toată lumea caută deja piesa, nu mai e un trend timpuriu.",
  },
];

export default function MethodologyPage() {
  return (
    <DocPage
      eyebrow="Cum funcționează"
      title="Metodologie"
      updated="12 decembrie 2026"
      prototypeNote={false}
      intro="Scorul early e o formulă transparentă, nu o cutie neagră. Fiecare alertă poate fi explicată prin semnalele care au declanșat-o."
      sections={[
        {
          id: "radar",
          title: "Radarul catalogului: alertele A, B și C",
          body: (
            <>
              <p>
                Urmărim <strong>doar piese Global Records</strong>, cu toate sunetele lor de pe TikTok: oficiale,
                sped up, remixuri și „original sound” urcate de fani. Regulile sunt aceleași pentru toate piesele și
                au fost fixate înainte să vedem rezultatele (<code>backend/pipeline/radar.py</code>).
              </p>
              <ul className="list-disc space-y-1 pl-5">
                <li>
                  <strong>Ritmul normal (ML).</strong> Pentru fiecare piesă, modelul învață din săptămânile anterioare câte
                  clipuri sunt normale (rată Poisson, medie mobilă exponențială) și măsoară cât de departe e săptămâna
                  curentă (scor z). Folosește doar trecutul fiecărei săptămâni.
                </li>
                <li>
                  <strong>🟢 A · piesă nouă care pornește:</strong> lansată în ultimii ~2 ani, scorul early trece de 60 în
                  ultimele 2 săptămâni.
                </li>
                <li>
                  <strong>🔁 B · piesă veche redescoperită:</strong> mai veche de ~2 ani, cu o săptămână recentă la peste 3
                  abateri standard de ritmul ei normal.
                </li>
                <li>
                  <strong>⚠️ C · versiunea neoficială preia trendul:</strong> un sunet neoficial are mai multe clipuri noi
                  în ultimele 2 săptămâni decât sunetul oficial.
                </li>
                <li>Sub 5 clipuri recente nu dăm alertă: e prea puțin semnal.</li>
                <li>
                  <strong>Spotify România (cross-platform).</strong> Din topul zilnic public (kworb.net): A sau B când
                  streamurile din ultimele 7 zile cresc cu cel puțin 20% față de săptămâna dinainte (minim 20.000), sau A
                  când o piesă nouă intră în top 100. Label-ul se verifică automat din linia ℗ a albumului (iTunes): doar
                  „Global Records”. Piesele GR găsite în top intră singure în catalog („descoperite automat”). La fel pentru topul
                  săptămânal YouTube România: creștere ≥ 20% față de săptămâna trecută, cu minim 100.000 de vizualizări.
                </li>
              </ul>
              <p>
                <strong>Publicul din România:</strong> TikTok nu spune din ce țară e un clip, așa că numărăm clipurile cu
                descriere în română. E o aproximare: pierdem clipurile fără text și pe românii care scriu în engleză.
              </p>
            </>
          ),
        },
        {
          id: "scor",
          title: "Scorul early (0–100)",
          body: (
            <>
              <p>
                În fiecare săptămână calculăm patru semnale, fiecare între 0 și 1, și le adunăm ponderat. Folosim
                <strong> doar datele disponibile până în acea săptămână</strong>, ca rezultatele backtest-ului să nu folosească
                informații din viitor.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {SIGNALS.map((s) => (
                  <div key={s.name} className="flex flex-col gap-2 rounded-xl border bg-card p-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-medium text-foreground">{s.name}</span>
                      <span className="font-mono text-lg font-semibold text-radar">{s.weight}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-radar" style={{ width: `${s.weight * 2.5}%` }} />
                    </div>
                    <p className="text-sm">{s.rule}</p>
                    <p className="text-sm italic">{s.why}</p>
                  </div>
                ))}
              </div>
            </>
          ),
        },
        {
          id: "alerta",
          title: "Alerta și fereastra de aur",
          body: (
            <>
              <p>
                Alerta pornește în prima săptămână în care scorul trece de <strong>pragul de 60</strong>. Data
                alertei este ziua primului clip „breakout” din acea săptămână.
              </p>
              <p>
                <strong>Fereastra de aur</strong> este perioada dintre alertă și vârf: momentul în care un artist mai
                poate intra în trend înainte să se satureze.
              </p>
            </>
          ),
        },
        {
          id: "backtest",
          title: "Cum validăm: backtest-ul",
          body: (
            <>
              <p>
                Luăm trenduri care au explodat deja și „mergem înapoi în timp” săptămână cu săptămână. Vârful real îl
                luăm din surse independente de TikTok: <strong>Google Trends</strong> și{" "}
                <strong>vizualizările Wikipedia</strong>.
              </p>
              <p>
                <strong>Avansul</strong> (lead time) este numărul de zile dintre alerta noastră și vârf. Verificăm și
                corelația dintre clipurile virale și căutări, la decalaje de 0–3 săptămâni. Vezi{" "}
                <Link href="/backtest/rampampam">backtest-ul pentru Rampampam (Minelli)</Link>.
              </p>
            </>
          ),
        },
        {
          id: "limite",
          title: "Limitele actuale",
          body: (
            <ul>
              <li>Eșantionul conține cele mai populare clipuri servite de TikTok, nu toate clipurile.</li>
              <li>Pragul și ponderile sunt reglate pe un număr mic de trenduri; vor fi recalibrate pe mai multe date.</li>
              <li>Deocamdată urmărim doar TikTok și doar sunetele, nu și formatele video.</li>
            </ul>
          ),
        },
        {
          id: "urmatorii-pasi",
          title: "Următorii pași",
          body: (
            <ul>
              <li>Gruparea clipurilor pe formate video (lip-sync, outfit, tranziții), cu AI.</li>
              <li>Instagram Reels și semnalul cross-platform.</li>
              <li>Grup de control mai mare și măsurarea alarmelor false.</li>
              <li>Alerte în timp real pentru echipele de A&R și marketing.</li>
            </ul>
          ),
        },
      ]}
    />
  );
}
