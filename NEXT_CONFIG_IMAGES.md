# Add this to your next.config.js / next.config.mjs (project root)

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // ProductImage uses unoptimized, but remotePatterns still recommended
    remotePatterns: [
      { protocol: "https", hostname: "ik.imagekit.io", pathname: "/**" },
      { protocol: "http", hostname: "localhost", port: "3000", pathname: "/**" },
      { protocol: "http", hostname: "127.0.0.1", port: "3000", pathname: "/**" },
    ],
  },
};

module.exports = nextConfig;
// or: export default nextConfig;
