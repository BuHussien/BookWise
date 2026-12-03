import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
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
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "m.media-amazon.com", pathname: "/images/**",},
      { protocol: "https", hostname: "placehold.co",},
      { protocol: "https", hostname: "ik.imagekit.io" },

    ],
  },
};

export default nextConfig;
