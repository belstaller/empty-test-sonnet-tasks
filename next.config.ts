import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enable React strict mode for highlighting potential issues
  reactStrictMode: true,

  // Forward Python backend API calls during development
  async rewrites() {
    const pythonApiUrl = process.env.PYTHON_API_URL ?? "http://localhost:8000";
    return [
      {
        source: "/python-api/:path*",
        destination: `${pythonApiUrl}/:path*`,
      },
    ];
  },

  // Custom headers for security
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
