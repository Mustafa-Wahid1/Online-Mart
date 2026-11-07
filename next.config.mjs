/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Allow any remote image in dev/prod for uploads + ImageKit
    remotePatterns: [
      {
        protocol: "https",
        hostname: "ik.imagekit.io",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "3000",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "4000",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "3000",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "4000",
        pathname: "/**",
      },
    ],
    // Fallback: don't block on unknown hosts in case port differs
    dangerouslyAllowSVG: true,
  },
};

export default nextConfig;
