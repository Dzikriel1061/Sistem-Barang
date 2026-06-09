/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  // Allow dev resources to be accessed from 127.0.0.1 and localhost (helps HMR/ws)
  allowedDevOrigins: [
    'http://127.0.0.1:3000',
    'http://localhost:3000',
    '127.0.0.1',
    'localhost',
  ],
  images: {
    unoptimized: true,
  },
}

export default nextConfig
