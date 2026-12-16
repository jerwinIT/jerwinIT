import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The page is still prerendered to static HTML; /api/contact runs as a
  // serverless function (it sends the contact form through Resend).
};

export default nextConfig;
