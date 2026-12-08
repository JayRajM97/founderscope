import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The share image reads council photos from disk, so ship them with that function.
  outputFileTracingIncludes: {
    "/api/og": ["./public/advisors/*.jpg"],
  },
};

export default nextConfig;
