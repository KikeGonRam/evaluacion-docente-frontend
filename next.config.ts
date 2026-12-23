import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Genera .next/standalone para una imagen Docker minima.
  output: "standalone",
};

export default nextConfig;
