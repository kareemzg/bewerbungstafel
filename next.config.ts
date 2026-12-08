import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  output: "export",
  // "" locally; "/bewerbungstafel" when built for GitHub Pages (see .github/workflows/pages.yml).
  basePath: process.env.NEXT_PUBLIC_BASE_PATH ?? "",
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  // A stray package-lock.json in the home folder would otherwise be picked as the workspace root.
  turbopack: { root: process.cwd() },
};

// Help pages (/hilfe) are written in MDX and imported by their route; no remark/rehype plugins.
const withMDX = createMDX();

export default withMDX(nextConfig);
