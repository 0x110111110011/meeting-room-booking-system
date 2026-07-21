import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fully client-rendered app: export static HTML so it can be hosted on any
  // static host (Render Static Site) with no Node server.
  output: "export",
};

export default nextConfig;
