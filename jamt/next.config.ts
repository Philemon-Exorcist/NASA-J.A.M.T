import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/game.html" },
        { source: "/play", destination: "/game.html" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
