
import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
    ],
  },
  webpack: (config) => {
    // The `discord.js` library uses optional dependencies that are not compatible with Webpack.
    // We mark them as externals to prevent Webpack from trying to bundle them,
    // as they will be available in the Node.js runtime.
    config.externals.push('zlib-sync', 'erlpack', 'bufferutil', 'utf-8-validate', 'sodium-native');
    return config;
  },
};

export default nextConfig;
