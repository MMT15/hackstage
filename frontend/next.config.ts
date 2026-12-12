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
  // /backtest → trendul-poveste (D11)
  async redirects() {
    return [{ source: "/backtest", destination: "/backtest/pretty-little-baby", permanent: false }];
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
