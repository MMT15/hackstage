// Conținutul pitch-ului (pitch.md). Cifrele vin DOAR din pitch/cifre-slide.md, cu sursa scrisă pe slide.
import Link from "next/link";
import { ArrowRight, Radar, Sparkles, Wand2 } from "lucide-react";
import { RadarSweep } from "@/components/radar-sweep";
// Brief real, generat dinainte cu Claude și salvat în cache (PLB × track-1, Irina Rimes): îl arătăm în PDF.
import exampleBrief from "../../../../data/cache/briefs/pretty-little-baby__track-1.json";
import catalog from "@shared/catalog.json";

export interface SlideDef {
  id: string;
  /** Notițe pentru vorbitor: ce spunem (nu apar pe slide). */
  notes?: string;
  /** Slide-ul e o imagine 1600×900 pusă ca atare (graficele din pitch/grafice/). */
  image?: { src: string; alt: string; source: string };
  body?: React.ReactNode;
  source?: string;
  /** Varianta pentru PDF, unde link-urile spre aplicație (localhost) nu merg. */
  printBody?: React.ReactNode;
  printSource?: string;
}

export const SLIDES: SlideDef[] = [
  {
    id: "titlu",
    notes: "Deschidem direct cu povestea; titlul stă 2 secunde.",
    body: (
      <div className="grid h-full grid-cols-[1fr_32%] items-center gap-[4cqw]">
        <div className="flex flex-col gap-[1.6cqw]">
          <Kicker>HACKSTAGE 2026 · prototip</Kicker>
          <h1 className="text-[7cqw] font-semibold leading-[1.02] tracking-tight">Trend Radar</h1>
          <p className="max-w-[42cqw] text-[2.6cqw] leading-snug text-muted-foreground text-pretty">
            Vedem trendul înainte să-l vadă algoritmul și îi spunem artistului ce să facă.
          </p>
        </div>
        <RadarSweep
          className="w-full"
          blips={[
            { angle: 40, distance: 0.1, hot: true },
            { angle: 177, distance: 0.29 },
            { angle: 315, distance: 0.39 },
          ]}
        />
      </div>
    ),
  },
  {
    id: "poveste",
    notes:
      "Povestea, 0:00–0:40. Spunem rar: 3.582 de followeri. 8,9 milioane de views. Sunet vechi de 3 ani. Oficialul abia pe 14 mai.",
    source: "TikTok, eșantion Apify (calcul Trend Radar); data creării sunetului din ID-ul TikTok",
    body: (
      <div className="flex h-full flex-col justify-center gap-[2.2cqw]">
        <Kicker>22 aprilie 2025</Kicker>
        <p className="max-w-[78cqw] text-[4.6cqw] font-semibold leading-[1.12] tracking-tight text-balance">
          Un creator cu <Num>3.582</Num> de followeri face <Num>8,9 mil.</Num> de views pe un sunet vechi de 3 ani.
        </p>
        <p className="text-[2.4cqw] text-muted-foreground">
          Sunetul a fost creat în septembrie 2022. Sunetul oficial apare abia pe <Num gold>14 mai</Num>.
        </p>
      </div>
    ),
  },
  {
    id: "curba",
    notes: "Arătăm curba: TikTok urcă primul, Google și Wikipedia vin după. Săgeata: 26 de zile.",
    image: {
      src: "/pitch/pretty_little_baby_curba.svg",
      alt: "Pretty Little Baby: TikTok vs. Google vs. Wikipedia, cu alerta pe 22 aprilie și vârful în săptămâna din 18 mai",
      source: "TikTok (Apify), Google Trends (mondial), Wikipedia pageviews · calcul Trend Radar",
    },
  },
  {
    id: "fraza",
    notes: "Fraza-cheie. Pauză după „1 din 100”.",
    source:
      "Google Trends (mondial); backtest Trend Radar (alertă 22 apr → vârf săpt. 18 mai) · TikTok Newsroom, 9 dec 2025",
    body: (
      <div className="flex h-full flex-col justify-center gap-[3cqw]">
        <p className="max-w-[80cqw] text-[4.2cqw] font-semibold leading-[1.15] tracking-tight text-balance">
          În săptămâna în care radarul ar fi dat alerta, căutările pe Google erau la <Num>1 din 100</Num>. Patru
          săptămâni mai târziu erau la <Num>100</Num>.
        </p>
        <div className="flex items-end gap-[5cqw]">
          <Stat value="26 de zile" label="alerta înaintea vârfului" />
          <Stat
            value="28,4 mil."
            label="utilizări pe TikTok: „Track of the Year 2025”"
            muted
          />
        </div>
      </div>
    ),
  },
  {
    id: "problema",
    notes: "Problema, 0:40–1:10. Când apare în trending, e deja târziu: fereastra de aur s-a pierdut.",
    source:
      "94% și „de 4 ori”: conform TikTok × Luminate, Music Impact Report 2026 (via Music Week) · 9,1 mil.: conform Business Forum, sep 2025",
    body: (
      <div className="flex h-full flex-col justify-center gap-[3.5cqw]">
        <div className="flex flex-col gap-[1cqw]">
          <Kicker>Problema</Kicker>
          <h2 className="max-w-[75cqw] text-[4.4cqw] font-semibold leading-[1.1] tracking-tight text-balance">
            Când un trend apare în trending, e deja târziu.
          </h2>
          <p className="text-[2.2cqw] text-muted-foreground">
            Fereastra de aur, de câteva zile, se pierde.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-[3cqw]">
          <Stat value="94%" label="din intrările Billboard Global 200 în 2025 au devenit virale întâi pe TikTok" />
          <Stat value="de 4 ori" label="mai mult stau în top piesele virale pe TikTok" />
          <Stat value="9,1 mil." label="de români folosesc TikTok în fiecare lună" />
        </div>
      </div>
    ),
  },
  {
    id: "solutia",
    notes: "Soluția, 1:10–1:30, într-o propoziție.",
    body: (
      <div className="flex h-full flex-col justify-center gap-[4cqw]">
        <h2 className="max-w-[80cqw] text-[4.6cqw] font-semibold leading-[1.1] tracking-tight text-balance">
          Trend Radar vede trendul <span className="text-radar">înainte să-l vadă algoritmul</span> și îi spune
          artistului ce să facă.
        </h2>
        <div className="grid grid-cols-3 gap-[3cqw]">
          <Step n="1" title="Detectează" text="Accelerație, nu volum: creatori mici cu milioane de views, sunete vechi redescoperite." />
          <Step n="2" title="Dovedește" text="Backtest pe trenduri reale: cu câte zile înainte de vârf am fi dat alerta." />
          <Step n="3" title="Acționează" text="Brief generat cu AI pentru o piesă din catalog: idee, hook, script, momentul potrivit." />
        </div>
      </div>
    ),
  },
  {
    id: "descoperire",
    notes: "Originalitate: semnalul nu e pe sunetul oficial.",
    source: "Apify, căutare de sunete (calcul Trend Radar)",
    body: (
      <div className="flex h-full flex-col justify-center gap-[3cqw]">
        <Kicker>Ce am descoperit</Kicker>
        <p className="max-w-[80cqw] text-[4.2cqw] font-semibold leading-[1.15] tracking-tight text-balance">
          Același trend era împărțit pe <Num>4 sunete</Num>. Cine urmărește doar sunetul oficial pierde începutul.
        </p>
        <ul className="grid grid-cols-3 gap-[3cqw] text-[1.8cqw] leading-snug text-muted-foreground">
          <li>
            <b className="text-foreground">Pretty Little Baby:</b> sunet din 2022
          </li>
          <li>
            <b className="text-foreground">Anxiety:</b> sunetul din 14 feb, înainte de lansare
          </li>
          <li>
            <b className="text-foreground">Dame Un Grrr:</b> „sunet original”, cu 3 săpt. înaintea celui oficial
          </li>
        </ul>
      </div>
    ),
  },
  {
    id: "backtest",
    notes:
      "„Pe 3 trenduri reale din 2025, radarul ar fi dat alerta cu 6 până la 26 de zile înaintea vârfului.” Dame Un Grrr e cazul slab, îl spunem.",
    image: {
      src: "/pitch/lead_time_trenduri.svg",
      alt: "Lead time pe 3 trenduri: Pretty Little Baby 26 de zile, Anxiety 19 zile, Dame Un Grrr 6 zile",
      source: "Backtest Trend Radar · vârful = săptămâna maximă Google Trends (mondial) · prag fix 60/100",
    },
  },
  {
    id: "control",
    notes:
      "Grupul de control. Spunem: „Pe 2 sunete care n-au explodat, radarul n-a dat nicio alertă.” NU spunem „0% alarme false”: sunt doar 2 cazuri.",
    source:
      "Grup de control Trend Radar: criteriu fixat înainte de rulare (cel mai folosit sunet din boom rămas sub 5.000 de clipuri), același scor și prag",
    body: (
      <div className="flex h-full flex-col justify-center gap-[3cqw]">
        <Kicker>Grup de control</Kicker>
        <p className="max-w-[80cqw] text-[4.2cqw] font-semibold leading-[1.15] tracking-tight text-balance">
          Pe <Num>2 sunete</Num> care n-au explodat, radarul n-a dat nicio alertă.
        </p>
        <div className="grid grid-cols-3 gap-[3cqw]">
          <Stat value="30" label="scor maxim: Dame Un Grrr (cover), 3.805 clipuri pe sunet" muted />
          <Stat value="44" label="scor maxim: Anxiety (Full Version), 1.542 clipuri pe sunet" muted />
          <Stat value="60" label="pragul de alertă, același ca la trendurile reale" />
        </div>
        <p className="max-w-[80cqw] text-[1.9cqw] leading-snug text-muted-foreground">
          Coverul avea un clip cu <Num>32,2 mil.</Num> de views, dar scorul a rămas 30: un singur clip viral nu
          ajunge, radarul cere accelerare.
        </p>
      </div>
    ),
  },
  {
    id: "demo",
    notes: "Demo, 1:30–2:30: dashboard → Pretty Little Baby → backtest. Apoi brief-ul live.",
    body: (
      <div className="flex h-full flex-col justify-center gap-[3cqw]">
        <Kicker>Demo live</Kicker>
        <h2 className="text-[5cqw] font-semibold leading-[1.05] tracking-tight">Radarul, pe date reale.</h2>
        <div className="flex flex-wrap gap-[1.5cqw]">
          <DemoLink href="/" icon={<Radar />} label="Radarul" />
          <DemoLink href="/trends/pretty-little-baby" icon={<ArrowRight />} label="Pretty Little Baby" />
          <DemoLink href="/backtest/pretty-little-baby" icon={<ArrowRight />} label="Backtest" />
        </div>
      </div>
    ),
    printSource: "Captură din aplicația Trend Radar, pe datele reale (12 dec 2026)",
    printBody: (
      <div className="flex h-full flex-col justify-center gap-[1.8cqw]">
        <h2 className="text-[3.4cqw] font-semibold leading-[1.05] tracking-tight">Radarul, pe date reale.</h2>
        <div className="flex items-start gap-[2.5cqw]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/pitch/demo-radar.png"
            alt="Dashboard-ul Trend Radar: radarul cu cele 3 trenduri și alerta cu 26, 19 și 6 zile înaintea vârfului"
            className="h-[35cqw] w-auto rounded-[1cqw] border border-radar/25"
          />
          <div className="flex flex-col gap-[1.2cqw]">
            <Kicker>Demo live</Kicker>
            <ol className="flex flex-col gap-[1cqw] text-[1.6cqw] leading-snug">
              <li><span className="font-mono text-radar">1</span> Radarul: 3 trenduri reale din 2025</li>
              <li><span className="font-mono text-radar">2</span> Pretty Little Baby: de ce crește</li>
              <li><span className="font-mono text-radar">3</span> Backtest: alerta cu 26 de zile înainte</li>
              <li><span className="font-mono text-radar">4</span> Brief pentru o piesă Global Records</li>
            </ol>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "brief",
    notes: "Momentul wow, 2:30–3:20: cineva din juriu alege piesa, brief-ul se scrie live.",
    body: (
      <div className="flex h-full flex-col justify-center gap-[3cqw]">
        <Kicker>
          <Sparkles className="inline size-[1.6cqw]" /> Generat cu AI, live
        </Kicker>
        <h2 className="max-w-[78cqw] text-[4.8cqw] font-semibold leading-[1.08] tracking-tight text-balance">
          Alegeți o piesă. Brief-ul se scrie acum, legat de semnalele trendului.
        </h2>
        <div className="flex">
          <DemoLink href="/brief?trend=pretty-little-baby" icon={<Wand2 />} label="Generează brief-ul" primary />
        </div>
      </div>
    ),
    printSource:
      "Brief generat cu AI (Claude) în Trend Radar, din semnalele trendului Pretty Little Baby; piesă din catalogul Global Records",
    printBody: <BriefExample />,
  },
  {
    id: "viziune",
    notes:
      "Viziunea, 3:20–4:00. Citatul lui Ștefan Lucian, apoi fraza de final, rar. Trend Radar nu înlocuiește artistul: îi spune când și cum să intre într-un trend.",
    source: "Citat și 40 mld. de streamuri: interviu MBW cu Ștefan Lucian, 5 feb 2026 (cifră declarată de companie)",
    body: (
      <div className="flex h-full flex-col justify-center gap-[3cqw]">
        <div className="flex flex-col gap-[1.2cqw]">
          <h2 className="text-[4.4cqw] font-semibold leading-[1.1] tracking-tight">
            Azi detectăm. <span className="text-muted-foreground">Mâine generăm automat clipul.</span>
          </h2>
          <p className="text-[2cqw] text-muted-foreground">
            Mai mulți artiști · alerte în timp real · Instagram Reels · formate video, nu doar sunete.
          </p>
        </div>
        <blockquote className="max-w-[78cqw] text-[2.2cqw] italic leading-snug text-muted-foreground">
          „Our priority is to integrate AI in ways that support creativity while preserving authenticity.”
          <span className="mt-[0.6cqw] block text-[1.6cqw] not-italic">Ștefan Lucian, Global Records</span>
        </blockquote>
        <p className="max-w-[80cqw] border-l-[0.4cqw] border-radar pl-[2cqw] text-[3.8cqw] font-semibold leading-[1.15] tracking-tight text-balance">
          Global Records, cu peste <Num>40 mld.</Num> de streamuri, poate fi primul pe fiecare trend, nu al zecelea.
        </p>
      </div>
    ),
  },
  {
    id: "onest",
    notes: "Rezervă pentru Q&A: nu-l arătăm în cele 4 minute.",
    source: "pitch/cifre-slide.md",
    body: (
      <div className="flex h-full flex-col justify-center gap-[2.5cqw]">
        <Kicker>Pentru întrebări · ce spunem deschis</Kicker>
        <ul className="grid grid-cols-2 gap-x-[4cqw] gap-y-[1.8cqw] text-[1.9cqw] leading-snug">
          <li>Rulăm pe date istorice din 2025, nu live. Arhitectura e aceeași; colectarea ar rula periodic.</li>
          <li>3 trenduri care au explodat + 2 sunete de control fără alertă. Prea puține ca să spunem „0% alarme false”.</li>
          <li>Eșantioane cu cele mai populare clipuri servite de TikTok (140 / 137 / 80), nu istoria completă.</li>
          <li>View-urile sunt cele de la colectare, nu din ziua postării; ziua o știm din data clipului.</li>
          <li>Găsim sunetele după text: ratăm reupload-urile fără titlul piesei. Pasul următor: recunoaștere audio.</li>
          <li>Pragul de alertă (60/100) e același pentru toate și nu a fost reglat după rezultate.</li>
          <li>Dame Un Grrr e cazul slab: la alertă, Google era deja la 74/100.</li>
          <li>Username-urile sunt anonimizate; la AI nu trimitem date personale.</li>
        </ul>
      </div>
    ),
  },
];

/** Brief-ul din cache, pentru PDF: ideea (primele 3 fraze), hook-ul, scriptul pe secunde și hashtag-urile. */
function BriefExample() {
  const b = exampleBrief;
  const track = catalog.find((t) => t.id === b.track_id);
  const idea = b.video_idea.split(/(?<=\.)\s+/).slice(0, 3).join(" ");
  return (
    <div className="flex h-full flex-col justify-center gap-[1.8cqw]">
      <div className="flex flex-col gap-[0.6cqw]">
        <Kicker>
          <Sparkles className="inline size-[1.4cqw]" /> Exemplu de brief · generat cu AI
        </Kicker>
        <h2 className="text-[2.8cqw] font-semibold leading-[1.1] tracking-tight text-balance">
          Trendul Pretty Little Baby <span className="text-radar">→</span> {track?.artist}, „{track?.title}”
        </h2>
      </div>
      <div className="grid grid-cols-[1fr_1.05fr] gap-[3cqw]">
        <div className="flex flex-col gap-[1.4cqw]">
          <BriefField label="Ideea">{idea}</BriefField>
          <BriefField label="Hook (primele 3 secunde)">{b.hook}</BriefField>
          <p className="font-mono text-[1.15cqw] text-radar">{b.hashtags.join("  ")}</p>
        </div>
        <div className="flex flex-col gap-[0.9cqw]">
          <span className="font-mono text-[1.1cqw] uppercase tracking-[0.15em] text-muted-foreground">Script</span>
          {b.script.map((s) => (
            <div key={s.time} className="grid grid-cols-[5.5cqw_1fr] gap-[1cqw] border-l-[0.25cqw] border-radar/40 pl-[1cqw]">
              <span className="font-mono text-[1.2cqw] text-radar tabular-nums">{s.time}</span>
              <span className="text-[1.3cqw] leading-snug">
                <span className="text-foreground">„{s.on_screen_text}”</span>
                <span className="block text-[1.1cqw] text-muted-foreground">{firstSentence(s.shot)}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function BriefField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-[0.4cqw]">
      <span className="font-mono text-[1.1cqw] uppercase tracking-[0.15em] text-muted-foreground">{label}</span>
      <p className="text-[1.4cqw] leading-snug text-pretty">{children}</p>
    </div>
  );
}

const firstSentence = (s: string) => s.split(/(?<=\.)\s+/)[0];

function Kicker({ children }: { children: React.ReactNode }) {
  return <p className="font-mono text-[1.4cqw] uppercase tracking-[0.2em] text-radar">{children}</p>;
}

function Num({ children, gold }: { children: React.ReactNode; gold?: boolean }) {
  return <span className={`tabular-nums ${gold ? "text-gold" : "text-radar"}`}>{children}</span>;
}

function Stat({ value, label, muted }: { value: string; label: string; muted?: boolean }) {
  return (
    <div className="flex flex-col gap-[0.6cqw]">
      <span className={`text-[5.4cqw] font-semibold leading-none tracking-tight tabular-nums ${muted ? "text-foreground" : "text-radar"}`}>
        {value}
      </span>
      <span className="max-w-[26cqw] text-[1.6cqw] leading-snug text-muted-foreground">{label}</span>
    </div>
  );
}

function Step({ n, title, text }: { n: string; title: string; text: string }) {
  return (
    <div className="flex flex-col gap-[0.8cqw] rounded-[1cqw] border border-radar/20 bg-radar/[0.04] p-[1.8cqw]">
      <span className="font-mono text-[1.4cqw] text-radar">{n}</span>
      <span className="text-[2.2cqw] font-semibold">{title}</span>
      <span className="text-[1.5cqw] leading-snug text-muted-foreground">{text}</span>
    </div>
  );
}

function DemoLink({
  href,
  icon,
  label,
  primary,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  primary?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-[0.8cqw] rounded-[0.8cqw] border px-[2cqw] py-[1.1cqw] text-[1.9cqw] font-medium transition-colors [&_svg]:size-[1.8cqw] ${
        primary
          ? "border-radar bg-radar text-primary-foreground hover:bg-radar/90"
          : "border-radar/40 hover:bg-radar/10"
      }`}
    >
      {icon}
      {label}
    </Link>
  );
}
