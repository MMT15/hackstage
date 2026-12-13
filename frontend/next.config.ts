import os from "node:os";
import path from "node:path";
import type { NextConfig } from "next";

// Adresele IPv4 ale laptopului în rețeaua locală, ca un coleg să poată deschide
// http://<ip>:3000 în dev. Se recalculează la fiecare pornire (rețeaua se poate schimba).
const lanIps = Object.values(os.networkInterfaces())
  .flat()
  .filter((i) => i && i.family === "IPv4" && !i.internal)
  .map((i) => i!.address);

const nextConfig: NextConfig = {
  // Doar pentru `next dev`: IP-urile din rețea + tunelul de port forwarding din VS Code.
  allowedDevOrigins: [...lanIps, "**.devtunnels.ms"],
  cacheComponents: true,
  partialPrefetching: true,
  // D19: produsul folosește doar piese Global Records. Paginile construite pe trendurile vechi
  // (Pretty Little Baby, Anxiety, Dame Un Grrr) nu mai sunt în produs: brief-ul pe trend e înlocuit de planul
  // de acțiune de pe pagina fiecărei piese, iar backtest-ul rămâne pe piesele GR.
  async redirects() {
    return [
      { source: "/backtest", destination: "/backtest/rampampam", permanent: false },
      { source: "/brief", destination: "/catalog", permanent: false },
      // Prezentarea finală e PDF-ul din repo; pitch-ul vechi din aplicație folosea trendurile non-GR.
      { source: "/pitch", destination: "https://github.com/MMT15/hackstage/blob/main/prezentare/Trend_Radar.pdf", permanent: false },
      { source: "/trenduri", destination: "/catalog", permanent: false },
      { source: "/predictie", destination: "/catalog", permanent: false },
      { source: "/trends/:id", destination: "/catalog", permanent: false },
      { source: "/backtest/pretty-little-baby", destination: "/backtest/rampampam", permanent: false },
      { source: "/backtest/anxiety", destination: "/backtest/rampampam", permanent: false },
      { source: "/backtest/dame-un-grrr", destination: "/backtest/rampampam", permanent: false },
    ];
  },
  turbopack: {
    // Rădăcina repo-ului, ca să putem importa ../shared/mock_trends.json
    root: path.join(__dirname, ".."),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
