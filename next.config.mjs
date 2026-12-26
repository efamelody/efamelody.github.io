/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "blogger.googleusercontent.com" },
      { protocol: "https", hostname: "**.googleusercontent.com" },
      { protocol: "https", hostname: "**.bp.blogspot.com" },
      { protocol: "https", hostname: "**.blogspot.com" },
      { protocol: "https", hostname: "resources.blogblog.com" },
    ],
  },
};

export default nextConfig;
