import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // @react-pdf/renderer is already in Next.js 16's auto-external list
  // Turbopack is default in Next.js 16 — empty config silences webpack warning
  turbopack: {},
}

export default nextConfig
