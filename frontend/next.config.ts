import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lock project root to this directory to prevent lockfile detection issues
  outputFileTracingRoot: __dirname,

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },

  webpack: (config, { isServer }) => {
    // Configure webpack to only watch the project directory
    config.watchOptions = {
      ...config.watchOptions,
      ignored: [
        '**/node_modules/**',
        '**/.git/**',
      ],
    };

    return config;
  },
};

export default nextConfig;
