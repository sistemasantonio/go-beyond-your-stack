import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /**
   * Cache Components (PPR) assumes routes can be partially static. Every
   * route here is per-user dynamic data (profiles, gap analysis, progress),
   * so the experimental static/dynamic split only adds friction. Decision D1
   * in .worklog/README.md.
   */
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
