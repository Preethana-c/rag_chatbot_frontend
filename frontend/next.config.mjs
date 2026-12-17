/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone", // small Docker image, runs behind nginx
  poweredByHeader: false,
};
export default nextConfig;
