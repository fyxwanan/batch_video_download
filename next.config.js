/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',  // 重要：生成 standalone 文件用于 Docker
  transpilePackages: ['xlsx'],
  webpack: (config) => {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      path: false,
      crypto: false,
    };
    return config;
  },
  // 生产环境优化
  swcMinify: true,
  compress: true,
  poweredByHeader: false,
  reactStrictMode: true,
}

module.exports = nextConfig