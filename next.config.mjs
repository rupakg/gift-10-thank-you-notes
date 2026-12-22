import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",          // static export to ./out
  images: { unoptimized: true },
  trailingSlash: true,
  outputFileTracingRoot: dirname(fileURLToPath(import.meta.url)), // keeps Next from picking a lockfile in a parent folder
};
export default nextConfig;
