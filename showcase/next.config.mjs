/**
 * Static Site Generation: `next build` writes every page as plain HTML into ./out,
 * which GitHub Pages can host with no server.
 *
 * NEXT_PUBLIC_BASE_PATH is "/lakbay-pangasinan" on GitHub Pages (project sites live under the
 * repository name) and empty when running locally.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath,
  trailingSlash: true, // writes /sites/index.html, which GitHub Pages serves at /sites/
  images: { unoptimized: true }, // photos are pre-optimized by scripts/optimize-images.mjs
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
