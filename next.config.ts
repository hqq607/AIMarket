// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true, // ✅ 忽略 ESLint 错误
  },
  typescript: {
    ignoreBuildErrors: true, // ✅ 忽略 TS 错误
  },
};

export default nextConfig;
