import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";
// The only outside origin the pages load is YouTube (no-cookie embeds). Fonts are self-hosted by next/font.
const YOUTUBE = "https://www.youtube-nocookie.com";

const contentSecurityPolicy = [
  "default-src 'self'",
  // Next.js inlines its bootstrap script without nonces, so 'unsafe-inline' stays. 'unsafe-eval' and ws: are for next dev only.
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  // React writes inline style attributes and next/font adds an inline stylesheet.
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  // Newsletter and magazine pictures are https links an admin pastes in, so any https host has to load.
  "img-src 'self' data: blob: https:",
  "media-src 'self' https:",
  `connect-src 'self'${isDev ? " ws:" : ""}`,
  `frame-src ${YOUTUBE}`,
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

// Turn off browser features the site does not use. Microphone is used by the "Say it" check.
const permissionsPolicy = [
  "camera=()",
  "geolocation=()",
  "payment=()",
  "usb=()",
  "bluetooth=()",
  "serial=()",
  "hid=()",
  "magnetometer=()",
  "display-capture=()",
  "microphone=(self)",
  `accelerometer=(self "${YOUTUBE}")`,
  `clipboard-write=(self "${YOUTUBE}")`,
  `encrypted-media=(self "${YOUTUBE}")`,
  `fullscreen=(self "${YOUTUBE}")`,
  `gyroscope=(self "${YOUTUBE}")`,
  `picture-in-picture=(self "${YOUTUBE}")`,
].join(", ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Fonts and logo the share pictures are drawn with.
  outputFileTracingIncludes: { "/share/[file]": ["./assets/fonts/*", "./public/logo.png"] },
  // The activities page is /activities; the new name also works, and so does the old one.
  async redirects() {
    return [
      { source: "/children-activities", destination: "/activities", permanent: true },
      { source: "/language-activities", destination: "/activities", permanent: true },
      { source: "/classroom-activities", destination: "/activities", permanent: true },
      // Spell Bee links shared with the message stuck to the end (/spell-bee/6%20…) go to the grade.
      { source: "/spell-bee/:grade(10|[6-9]){%20}:rest(.*)", destination: "/spell-bee/:grade", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: permissionsPolicy },
        ],
      },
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
