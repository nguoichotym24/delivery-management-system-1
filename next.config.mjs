/** @type {import('next').NextConfig} */
const BACKEND_ORIGIN = process.env.BACKEND_ORIGIN || process.env.NEXT_PUBLIC_BACKEND_ORIGIN || 'http://localhost:4000'
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      {
        source: "/api-backend/:path*",
        destination: `${BACKEND_ORIGIN.replace(/\/$/, "")}/api/:path*`,
      },
    ]
  },
}

export default nextConfig
