import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

if (process.env.NODE_ENV === "development" && process.env.ENABLE_CF_DEV === "true") {
  initOpenNextCloudflareForDev();
}

const nextConfig: NextConfig = {
  output: "standalone",
  allowedDevOrigins: ["192.168.0.132", "localhost", "127.0.0.1"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
