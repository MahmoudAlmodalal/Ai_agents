/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: '/learn/tools', destination: '/tools', permanent: true },
      { source: '/learn/templates', destination: '/templates', permanent: true },
      { source: '/learn/borrowhub', destination: '/borrowhub', permanent: true },
      { source: '/learn/glossary', destination: '/glossary', permanent: true },
      { source: '/learn/faq', destination: '/faq', permanent: true },
      { source: '/learn/about', destination: '/about', permanent: true },
      { source: '/learn/start', destination: '/start', permanent: true },
      { source: '/learn/diagrams', destination: '/diagrams', permanent: true },
    ];
  },
};

export default nextConfig;
