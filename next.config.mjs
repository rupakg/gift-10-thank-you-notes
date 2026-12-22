/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",          // static export to ./out
  images: { unoptimized: true },
  trailingSlash: true,
};
export default nextConfig;
