import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [process.env.RAILWAY_PUBLIC_DOMAIN ?? ""].filter(Boolean),
};

export default nextConfig;
