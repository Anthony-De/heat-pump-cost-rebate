import type { NextConfig } from "next";

// GitHub Pages serves a project site from /<repo-name>/, so the backup build
// sets NEXT_PUBLIC_BASE_PATH. Cloudflare Pages and local dev leave it empty.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  // Static export: the site is plain HTML/JS and can be hosted anywhere.
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
