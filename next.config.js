/** @type {import('next').NextConfig} */
const nextConfig = {
  // A stray package-lock.json in the home folder confuses root detection.
  turbopack: {
    root: __dirname,
  },
  // Old polo pages (out-of-stock placeholders) now point to the in-stock polos.
  async redirects() {
    return [
      { source: "/product/polo-navy", destination: "/product/polo-cobalt-blue", permanent: true },
      { source: "/product/polo-sage", destination: "/product/polo-sage-green", permanent: true },
    ];
  },
};

module.exports = nextConfig;
