import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  agentRules: false,
  cacheComponents: true,
  devIndicators: false,
  partialPrefetching: true,
  images: {
    localPatterns: [
      {
        pathname: "/images/**",
        search: "?v=v4c",
      },
    ],
  },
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
