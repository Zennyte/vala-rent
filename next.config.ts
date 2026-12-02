import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // classic dynamic rendering: every booking page reads live availability from the database
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
