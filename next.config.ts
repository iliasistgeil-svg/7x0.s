import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // Prevent Next.js from bundling native Node modules — required for Vercel
  serverExternalPackages: ["better-sqlite3", "@libsql/client", "kysely-libsql"],
  turbopack: {
    root: path.resolve(__dirname),
  },
  // Let Cloudflare handle image optimization; required for GIF support
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      {
        // Static assets — Cloudflare caches these at the edge for 1 year
        source: "/:path*\\.(png|jpg|jpeg|gif|webp|svg|ico|woff2|woff|ttf)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        // Next.js built chunks are content-hashed, safe to cache forever
        source: "/_next/static/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
