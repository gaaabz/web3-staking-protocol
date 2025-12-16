import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Empty turbopack config to silence warning about webpack config */
  turbopack: {},
  /* Configure webpack to resolve node_modules correctly */
  webpack: (config) => {
    config.resolve.fallback = { fs: false, net: false, tls: false };
    return config;
  },
};

export default nextConfig;
