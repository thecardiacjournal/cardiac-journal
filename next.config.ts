import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Use standalone output for minimal Docker images without altering Vercel builds */
  output: process.env.DOCKER_BUILD === "true" ? "standalone" : undefined,
  cacheComponents: true,
  partialPrefetching: true,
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
