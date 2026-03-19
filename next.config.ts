import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // All pages are client-side rendered — no static export
  // Avoids serialization issues with event handlers in Server Components
};

export default nextConfig;
