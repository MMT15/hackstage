import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
