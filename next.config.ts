import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The activities page is /activities; the new name also works, and so does the old one.
  async redirects() {
    return [
      { source: "/children-activities", destination: "/activities", permanent: true },
      { source: "/language-activities", destination: "/activities", permanent: true },
      { source: "/classroom-activities", destination: "/activities", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/download/:file*.apk",
        headers: [
          { key: "Content-Type", value: "application/vnd.android.package-archive" },
          { key: "Content-Disposition", value: 'attachment; filename="neti-bala-siksha.apk"' },
          { key: "Cache-Control", value: "public, max-age=300" },
        ],
      },
    ];
  },
};

export default nextConfig;
