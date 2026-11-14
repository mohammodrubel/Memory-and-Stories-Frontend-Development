import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve(__dirname, "..", ".."),
  },
  experimental: {
    optimizePackageImports: [
      "react-icons",
      "lucide-react",
      "framer-motion",
      "date-fns",
      "lodash",
    ],
  },
  async redirects() {
    return [
      { source: "/login", destination: "/auth", permanent: true },
      { source: "/register", destination: "/auth", permanent: true },
      { source: "/signup", destination: "/auth", permanent: true },
      { source: "/sign-in", destination: "/auth", permanent: true },
      { source: "/about", destination: "/about-us", permanent: true },
    ];
  },
};

export default nextConfig;
