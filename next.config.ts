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
    basePath: "/PSUTI-DevOps-Lab-7",
    trailingSlash: true,
    images: {
      unoptimized: true,
    },
  }),
}

export default nextConfig
