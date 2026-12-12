import { Info } from "lucide-react";

export interface DocSection {
  id: string;
  title: string;
  body: React.ReactNode;
}

/** Pagină de text (termeni, confidențialitate, metodologie...) cu cuprins lateral. */
export function DocPage({
  eyebrow,
  title,
  intro,
  updated,
  sections,
  prototypeNote = true,
}: {
  eyebrow: string;
  title: string;
  intro?: React.ReactNode;
  updated: string;
  sections: DocSection[];
  prototypeNote?: boolean;
}) {
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-3">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-radar">{eyebrow}</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        {intro && <div className="max-w-2xl text-muted-foreground text-pretty">{intro}</div>}
        <p className="text-xs text-muted-foreground">Ultima actualizare: {updated}</p>
      </header>

      {prototypeNote && (
        <div className="flex max-w-3xl items-start gap-2 rounded-lg border border-gold/30 bg-gold/5 px-4 py-3 text-sm text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0 text-gold" />
          <p>
            Trend Radar este un prototip construit în 24 de ore la hackathonul HACKSTAGE (București, 12–13 decembrie
            2026). Textul descrie cum funcționează prototipul și va fi revizuit juridic înainte de orice lansare
            publică.
          </p>
        </div>
      )}

      <div className="grid gap-10 lg:grid-cols-[200px_1fr]">
        <nav className="hidden lg:block">
          <ul className="sticky top-20 flex flex-col gap-2 border-l pl-4 text-sm">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="text-muted-foreground transition-colors hover:text-foreground">
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <article className="flex max-w-3xl flex-col gap-10">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} className="flex scroll-mt-20 flex-col gap-3">
              <h2 className="flex items-baseline gap-3 text-xl font-medium">
                <span className="font-mono text-sm text-radar">{String(i + 1).padStart(2, "0")}</span>
                {s.title}
              </h2>
              <div className="doc-prose flex flex-col gap-3 leading-relaxed text-muted-foreground">{s.body}</div>
            </section>
          ))}
        </article>
      </div>
    </div>
  );
}
