import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath: "/kalisnow-studio",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
