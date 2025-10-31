/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  env: {
    // API URL can be overridden by environment variable
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000',
  },
}

module.exports = nextConfig
