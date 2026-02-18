import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'ui-avatars.com',
        port: '', // leave blank for default
        pathname: '/**', // or more specific like '/photo-*/**'
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '', // leave blank for default
        pathname: '/**', // or more specific like '/photo-*/**'
      },
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**', // matches anything under placehold.co
      },
      {
        protocol: 'https',
        hostname: 'ui-avatars.com',
        port: '',
        pathname: '/api/**', // ui-avatars API endpoint
      },
    ],
  },
  allowedDevOrigins: ['http://192.168.0.110:3000'],
};

export default nextConfig;
