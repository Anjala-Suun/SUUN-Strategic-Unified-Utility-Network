export type RateRule = { name: string; limit: number; windowMs: number }

const WINDOW_MS = 60_000

export function clientIp(headers: Headers): string {
  const realIp = headers.get("x-real-ip")?.trim()
  if (realIp) return realIp.slice(0, 80)
  const forwarded = headers.get("x-forwarded-for")
  if (forwarded) {
    const hops = forwarded
      .split(",")
      .map((hop) => hop.trim())
      .filter(Boolean)
    const last = hops.at(-1)
    if (last) return last.slice(0, 80)
  }
  return "unknown"
}

export function rateRule(method: string, pathname: string, headers: Headers): RateRule | null {
  if (pathname === "/status" || pathname.startsWith("/status/")) {
    return { name: "status", limit: 30, windowMs: WINDOW_MS }
  }
  if (pathname.startsWith("/auth/") || pathname.startsWith("/api/")) {
    return { name: "api", limit: 20, windowMs: WINDOW_MS }
  }
  const isAction = method === "POST" && (pathname === "/sign-in" || pathname === "/account" || headers.has("next-action"))
  if (isAction) {
    return { name: "action", limit: 10, windowMs: WINDOW_MS }
  }
  return null
}
