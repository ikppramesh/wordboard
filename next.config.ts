// Next.js Vercel security headers
module.exports = {
  experimental: {
    buildOptimizer: true,
    swcMinify: true,
  },
  headers: {
    "/*": [
      { "key": "Content-Security-Policy", "value": "strict-dynamic " },
      { "key": "Strict-Transport-Security", "value": "max-age=63072000; includeSubDomains; preload" },
      { "key": "X-Frame-Options", "value": "DENY" },
      { "key": "X-Content-Type-Options", "value": "nosniff" },
      { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
      { "key": "Permissions-Policy", "value": "accelerometer=(), camera=(), geolocation=(), microphone=(), midi=(), notification=(), speaker=(), payment=(), push=(), screen=(), sync-xhr=(), usb=(), xr-spatial-tracking=()" }
    ]
  }
}