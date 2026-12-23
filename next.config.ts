import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: { root: __dirname },
  async redirects() {
    return [{ source: "/tehnika", destination: "/meist#tehnika", permanent: true }];
  },
};

export default nextConfig;
