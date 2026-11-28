import { NextResponse, type NextRequest } from "next/server"
import { isBlockedUserAgent } from "@/lib/security/bot"
import { rateLimit } from "@/lib/security/rate-limit"
import { clientIp, rateRule } from "@/lib/security/request"
import { updateSession } from "@/lib/supabase/proxy"

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (pathname !== "/robots.txt" && isBlockedUserAgent(request.headers.get("user-agent"))) {
    return new NextResponse("Forbidden", {
      status: 403,
      headers: {
        "cache-control": "no-store",
        "content-type": "text/plain; charset=utf-8",
      },
    })
  }

  const rule = rateRule(request.method, pathname, request.headers)
  if (rule) {
    const result = rateLimit(`${rule.name}:${clientIp(request.headers)}`, rule.limit, rule.windowMs)
    if (!result.ok) {
      return new NextResponse("Too many requests", {
        status: 429,
        headers: {
          "cache-control": "no-store",
          "content-type": "text/plain; charset=utf-8",
          "retry-after": String(result.retryAfter),
        },
      })
    }
  }

  return updateSession(request)
}

export const config = {
  matcher: [
    // Skip Next internals, including the dev HMR socket. Running the session
    // refresh on that upgrade breaks hydration, so client navigation never attaches.
    "/((?!_next/|__nextjs|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
}
