import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  serverExternalPackages: ['@daytona/sdk'],
  turbopack: { root: process.cwd() },
}

export default nextConfig
