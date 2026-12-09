import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const configuredApiOrigin = process.env.SITE_API_ORIGIN;

if (process.env.VERCEL && !configuredApiOrigin) {
  throw new Error("Configure SITE_API_ORIGIN in Vercel to connect the Node API.");
}

const apiOrigin = new URL(configuredApiOrigin || "http://localhost:8001").origin;

const nextConfig = {
  turbopack: {
    root: dirname(fileURLToPath(import.meta.url)),
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${apiOrigin}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
