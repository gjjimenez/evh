import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow tunnel domains to connect to the dev server (HMR WebSockets)
  allowedDevOrigins: ["*.trycloudflare.com", "*.loca.lt", "*.ngrok-free.app"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "wp.ditsolution.net",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;
