import path from "node:path"
import type { NextConfig } from "next"

const isGitHubPages = process.env.GITHUB_PAGES === "true"

const nextConfig: NextConfig = {
  ...(isGitHubPages
    ? {}
    : {
        cacheComponents: true,
        partialPrefetching: true,
      }),

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  output: isGitHubPages ? "export" : "standalone",

  ...(isGitHubPages && {
    basePath: "/PSUTI-DevOps-Lab-6-7",
    trailingSlash: true,
    images: {
      unoptimized: true,
    },
  }),

  outputFileTracingRoot: path.join(import.meta.dirname, "../../"),
}

export default nextConfig
