/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    // Proxy /api/* to the Hermes backend so CORS isn't an issue in dev.
    // In production, set NEXT_PUBLIC_HERMES_URL to your Hermes instance URL.
    const hermesUrl = process.env.HERMES_INTERNAL_URL ?? process.env.NEXT_PUBLIC_HERMES_URL ?? 'http://localhost:7860';
    return [
      {
        source: '/hermes/:path*',
        destination: `${hermesUrl}/:path*`,
      },
    ];
  },
};

module.exports = nextConfig;
