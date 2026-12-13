import { CalendarClock, PiggyBank, Radar } from "lucide-react";
import { cn } from "@/lib/utils";

/** De ce contează pentru label: momentul potrivit și bugetul pus unde dă rezultate. Fără cifre inventate. */
const POINTS = [
  {
    icon: CalendarClock,
    title: "Știți când să împingeți o piesă",
    text: "Radarul semnalează piesa când începe să urce singură pe TikTok, Spotify sau YouTube România, nu după ce a ajuns în topuri. Echipa intervine cât trendul încă crește, nu după vârf.",
  },
  {
    icon: PiggyBank,
    title: "Bugetul de marketing merge unde dă rezultate",
    text: "Banii de promovare ajung pe piesele pe care ascultătorii le aleg deja, nu pe ghicit. Planul propune un test cu buget mic și un prag clar: când creșteți investiția și când vă opriți. Mai puține campanii pe piese fără semnal.",
  },
  {
    icon: Radar,
    title: "Tot catalogul, urmărit automat",
    text: "TikTok, Spotify și YouTube într-un singur loc, label-ul verificat automat, piesele noi descoperite singure din topuri și raportul săptămânii gata de trimis echipei.",
  },
];

export function WhyItMatters({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <section aria-labelledby="de-ce" className={cn("flex flex-col gap-6", className)}>
      <div className="flex flex-col gap-2">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-radar">De ce contează pentru label</p>
        <h2 id="de-ce" className={cn("font-semibold tracking-tight text-balance", compact ? "text-xl" : "text-2xl sm:text-3xl")}>
          Momentul potrivit și bugetul pus acolo unde ascultătorii sunt deja.
        </h2>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {POINTS.map((p) => (
          <div key={p.title} className="flex flex-col gap-3 rounded-2xl border bg-card/60 p-5">
            <p.icon className="size-5 text-radar" aria-hidden />
            <h3 className="font-medium text-balance">{p.title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{p.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
