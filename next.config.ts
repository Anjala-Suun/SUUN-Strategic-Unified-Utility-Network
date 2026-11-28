import type { NextConfig } from "next"

function supabaseConnectSources(): string {
  const configured = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  const origins = ["https://*.supabase.co", "wss://*.supabase.co"]
  if (configured) {
    try {
      const origin = new URL(configured).origin
      origins.unshift(origin, origin.replace(/^https:/, "wss:"))
    } catch {
      // Ignore a malformed URL and keep the wildcard Supabase hosts.
    }
  }
  return origins.join(" ")
}

function contentSecurityPolicy(): string {
  const directives = [
    "default-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    // Next.js sends the page payload in inline scripts, and the theme boot
    // script is inline so the first paint matches the saved theme.
    // script-src-attr blocks inline event handlers anyway.
    // React dev mode requires 'unsafe-eval' for callstack reconstruction;
    // production stays strict without it.
    process.env.NODE_ENV === "development"
      ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
      : "script-src 'self' 'unsafe-inline'",
    "script-src-attr 'none'",
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self'",
    "img-src 'self' data: blob: https://robertsspaceindustries.com https://*.robertsspaceindustries.com https://i.ytimg.com https://cdn.star-citizen.wiki https://media.starcitizen.tools https://cstone.space https://media.robertsspaceindustries.com https://cdn.discordapp.com",
    `connect-src 'self' ${supabaseConnectSources()}`,
    "frame-src https://www.youtube.com https://www.youtube-nocookie.com",
    "media-src 'self' https://www.youtube.com https://www.youtube-nocookie.com",
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    "upgrade-insecure-requests",
  ]
  return directives.join("; ")
}

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy() },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  },
]

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "cdn.star-citizen.wiki" },
      { protocol: "https", hostname: "media.starcitizen.tools" },
      { protocol: "https", hostname: "cstone.space" },
      { protocol: "https", hostname: "media.robertsspaceindustries.com" },
      { protocol: "https", hostname: "cdn.discordapp.com" },
    ],
  },
  cacheComponents: true,
  partialPrefetching: true,
  // The dev server is opened at 127.0.0.1 while Next allows localhost by default.
  allowedDevOrigins: ["127.0.0.1"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }]
  },
}

export default nextConfig
