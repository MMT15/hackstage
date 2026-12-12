import type { Metadata } from "next";
import { DocPage } from "@/components/doc-page";

export const metadata: Metadata = { title: "Politica de cookie-uri · Trend Radar" };

export default function CookiesPage() {
  return (
    <DocPage
      eyebrow="Legal"
      title="Politica de cookie-uri"
      updated="12 decembrie 2026"
      intro="Nu folosim cookie-uri de analiză, de publicitate sau de urmărire între site-uri."
      sections={[
        {
          id: "ce-folosim",
          title: "Ce stocăm în browserul tău",
          body: (
            <>
              <p>O singură înregistrare, strict necesară:</p>
              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full text-left text-sm">
                  <thead className="bg-muted/50 text-xs uppercase tracking-wider">
                    <tr>
                      <th className="px-3 py-2 font-medium">Nume</th>
                      <th className="px-3 py-2 font-medium">Tip</th>
                      <th className="px-3 py-2 font-medium">Scop</th>
                      <th className="px-3 py-2 font-medium">Durată</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-t">
                      <td className="px-3 py-2 font-mono text-xs">tr-cookie-notice-v1</td>
                      <td className="px-3 py-2">localStorage</td>
                      <td className="px-3 py-2">Reține că ai închis mesajul despre cookie-uri</td>
                      <td className="px-3 py-2">Până ștergi datele browserului</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p>
                Fiind strict necesară și fără informații despre tine, această stocare nu necesită consimțământ.
              </p>
            </>
          ),
        },
        {
          id: "terti",
          title: "Conținut de la terți",
          body: (
            <p>
              Când deschizi pagina unui trend, clipurile TikTok sunt încărcate prin player-ul oficial TikTok. TikTok
              poate seta propriile cookie-uri, conform politicii sale. Clipurile apar doar pe paginile de trend, nu pe
              restul site-ului.
            </p>
          ),
        },
        {
          id: "control",
          title: "Cum controlezi stocarea",
          body: (
            <p>
              Poți șterge oricând datele site-ului din setările browserului. Site-ul funcționează la fel, doar că
              mesajul despre cookie-uri va apărea din nou.
            </p>
          ),
        },
      ]}
    />
  );
}
