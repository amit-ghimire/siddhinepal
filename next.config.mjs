import { withPayload } from '@payloadcms/next/withPayload'

const serverURL = new URL(process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000')

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Payload prefixes media URLs with serverURL, so they are absolute.
  // next/image answers 400 for any absolute host not listed here.
  images: {
    remotePatterns: [
      {
        protocol: serverURL.protocol.slice(0, -1),
        hostname: serverURL.hostname,
        port: serverURL.port,
        pathname: '/api/media/file/**',
      },
    ],
  },
  output: 'standalone',
  // Sharp 0.33+ split platform binaries into @img/* packages. Tracing
  // sharp/** alone yields the wrapper without the binary and produces
  // "'sharp' is required to be installed in standalone mode" at runtime.
  outputFileTracingIncludes: {
    '/**': ['./node_modules/sharp/**/*', './node_modules/@img/**/*'],
  },
}

export default withPayload(nextConfig)
