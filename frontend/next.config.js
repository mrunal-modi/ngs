/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  // Note: NEXT_PUBLIC_* variables are automatically loaded from .env.local
  // No need to explicitly define them in env config
}

module.exports = nextConfig
