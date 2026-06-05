/** @type {import('next').NextConfig} */
const os = require("os");

// Helper function to get the device's local IPv4 address
function getAllLocalIPv4() {
  const interfaces = os.networkInterfaces();
  const ips = [];
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === "IPv4" && !iface.internal) {
        ips.push(iface.address);
      }
    }
  }
  return ips;
}

const isDevelopment = process.env.NEXT_PUBLIC_APP_ENV === "development";
const allowedDevOrigins = isDevelopment ? getAllLocalIPv4() : ["example.com"];

const nextConfig = {
  allowedDevOrigins,
  serverExternalPackages: ["bcryptjs"],
  images: {
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
  },
  async redirects() {
    return [
      {
        source: "/table/:shopId",
        destination: "/hub/:shopId?type=table",
        permanent: true,
      },
      {
        source: "/table/:shopId/:path*",
        destination: "/hub/:shopId/:path*?type=table",
        permanent: true,
      },
      {
        source: "/scan/:shopId",
        destination: "/hub/:shopId?type=scan",
        permanent: true,
      },
      {
        source: "/scan/:shopId/:path*",
        destination: "/hub/:shopId/:path*?type=scan",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/uploads/:path*",
        destination: "/api/uploads/:path*",
      },
    ];
  },
};

module.exports = nextConfig;
