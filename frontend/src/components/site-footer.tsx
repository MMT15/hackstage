import Link from "next/link";

const PRODUCT = [
  { href: "/catalog", label: "Catalogul vostru" },
  { href: "/", label: "Radar" },
  { href: "/raport", label: "Raportul săptămânii" },
  { href: "/backtest/rampampam", label: "Backtest" },
  { href: "/metodologie", label: "Metodologie" },
];

const LEGAL = [
  { href: "/transparenta-ai", label: "Transparență AI" },
  { href: "/confidentialitate", label: "Confidențialitate" },
  { href: "/cookie-uri", label: "Politica de cookie-uri" },
  { href: "/termeni", label: "Termeni și condiții" },
];

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-10 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr]">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 font-semibold">
            <span className="size-2.5 rounded-full bg-radar" />
            Trend Radar
          </div>
          <p className="max-w-sm text-sm text-muted-foreground text-pretty">
            Radarul catalogului Global Records: vă arată care dintre piesele voastre a început deja să fie un
            trend pe TikTok, cu dovezile și un plan de acțiune.
          </p>
          <p className="text-xs text-muted-foreground">
            Surse de date: clipuri publice TikTok (prin Apify), topurile Spotify și YouTube România (kworb.net), label din linia ℗ (iTunes), Google Trends, Wikipedia pageviews.
          </p>
        </div>
        <FooterCol title="Produs" links={PRODUCT} />
        <FooterCol title="Legal" links={LEGAL} />
      </div>
      <div className="border-t">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-muted-foreground sm:px-6">
          <span>© 2026 Echipa Trend Radar · Prototip HACKSTAGE 2026</span>
          <span>Conținutul generat cu AI este etichetat ca atare.</span>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div className="flex flex-col gap-3">
      <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{title}</span>
      <ul className="flex flex-col gap-2 text-sm">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-foreground/80 transition-colors hover:text-foreground">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
