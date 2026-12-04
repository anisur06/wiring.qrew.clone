import type { NextConfig } from "next";

const repositoryName =
  process.env.GITHUB_ACTIONS === "true"
    ? process.env.GITHUB_REPOSITORY?.split("/")[1]
    : undefined;
const basePath =
  process.env.NEXT_PUBLIC_BASE_PATH ??
  (repositoryName && !repositoryName.endsWith(".github.io") ? `/${repositoryName}` : "");
const isStaticExport =
  process.env.GITHUB_ACTIONS === "true" || process.env.NEXT_EXPORT === "true";

const nextConfig: NextConfig = {
  ...(isStaticExport
    ? {
        output: "export",
        trailingSlash: true,
        images: {
          unoptimized: true,
        },
      }
    : {
        cacheComponents: true,
        partialPrefetching: true,
      }),
  ...(basePath ? { basePath } : {}),
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  reactCompiler: true,
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
