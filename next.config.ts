import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  // Allow access to remote image placeholder.
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
    ],
  },
  output: 'standalone',
  // rwanda-geo loads its compressed administrative data at runtime using
  // filesystem fallback. Explicitly include those files in Vercel's
  // standalone/serverless output so the API can read them in production.
  outputFileTracingIncludes: {
    '/api/locations': [
      './node_modules/rwanda-geo/dist/data/*.json.gz',
      './node_modules/rwanda-geo/src/data/*.json.gz',
      './node_modules/rwanda-geo/dist/data-embedded/*.js',
      './node_modules/rwanda-geo/src/data-embedded/*.js',
    ],
  },
  transpilePackages: ['motion'],
  webpack: (config, {dev}) => {
    // HMR is disabled in AI Studio via DISABLE_HMR env var.
    // Do not modify—file watching is disabled to prevent flickering during agent edits.
    if (dev && process.env.DISABLE_HMR === 'true') {
      config.watchOptions = {
        ignored: /.*/,
      };
    }
    return config;
  },
};

export default nextConfig;
