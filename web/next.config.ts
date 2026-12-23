import type { NextConfig } from "next";

// `next dev` also serves *.dev.ts routes, for Retouche. The export knows nothing about them.
const isDev = process.env.NODE_ENV === "development";

// Static export for GitHub Pages (user site at the domain root, so no basePath).
const nextConfig: NextConfig = {
  output: isDev ? undefined : "export",
  pageExtensions: isDev ? ["dev.ts", "tsx", "ts"] : ["tsx", "ts"],
  images: { unoptimized: true },
  trailingSlash: false,
  // Its cache missed a saved stylesheet, and both the dev server and a build showed the old one. Without it they take a few seconds longer.
  // The styles go into the page: as a file of their own they kept it blank until they had come too.
  experimental: { turbopackFileSystemCacheForDev: false, turbopackFileSystemCacheForBuild: false, inlineCss: true },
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
