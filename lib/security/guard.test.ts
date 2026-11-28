import assert from "node:assert/strict"
import test from "node:test"
import { isBlockedUserAgent } from "./bot"
import { sanitizeUpstreamMessage } from "./errors"
import { rateLimit, resetRateLimits } from "./rate-limit"
import { clientIp, rateRule } from "./request"

test("blocks known scrapers, headless agents, and empty user agents", () => {
  assert.equal(isBlockedUserAgent(null), true)
  assert.equal(isBlockedUserAgent("   "), true)
  assert.equal(isBlockedUserAgent("Mozilla/5.0 GPTBot/1.0"), true)
  assert.equal(isBlockedUserAgent("ClaudeBot"), true)
  assert.equal(isBlockedUserAgent("python-requests/2.32.0"), true)
  assert.equal(isBlockedUserAgent("Mozilla/5.0 HeadlessChrome/120.0"), true)
  assert.equal(isBlockedUserAgent("Mozilla/5.0 (compatible; Google-Extended)"), true)
  assert.equal(isBlockedUserAgent("FirecrawlAgent/1.0"), true)
})

test("allows browsers, curl, search crawlers, and Vercel", () => {
  assert.equal(
    isBlockedUserAgent("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36"),
    false,
  )
  assert.equal(isBlockedUserAgent("curl/8.7.1"), false)
  assert.equal(isBlockedUserAgent("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"), false)
  assert.equal(isBlockedUserAgent("Mozilla/5.0 (compatible; Applebot/0.1)"), false)
  assert.equal(isBlockedUserAgent("Vercel-Health-Check"), false)
})

test("rate limit closes after the budget and opens on a new window", () => {
  resetRateLimits()
  assert.equal(rateLimit("ip", 2, 1_000, 0).ok, true)
  assert.equal(rateLimit("ip", 2, 1_000, 10).ok, true)
  const blocked = rateLimit("ip", 2, 1_000, 20)
  assert.equal(blocked.ok, false)
  if (!blocked.ok) assert.equal(blocked.retryAfter >= 1, true)
  assert.equal(rateLimit("ip", 2, 1_000, 1_001).ok, true)
})

test("client ip prefers the platform real ip", () => {
  const headers = new Headers({ "x-real-ip": "203.0.113.8", "x-forwarded-for": "1.2.3.4, 203.0.113.8" })
  assert.equal(clientIp(headers), "203.0.113.8")
  assert.equal(clientIp(new Headers({ "x-forwarded-for": "1.2.3.4, 198.51.100.9" })), "198.51.100.9")
})

test("rate rules cover status, auth, and server actions only", () => {
  assert.equal(rateRule("GET", "/status", new Headers())?.name, "status")
  assert.equal(rateRule("GET", "/auth/callback", new Headers())?.name, "api")
  assert.equal(rateRule("POST", "/sign-in", new Headers())?.name, "action")
  assert.equal(rateRule("GET", "/", new Headers()), null)
  assert.equal(rateRule("GET", "/about", new Headers()), null)
})

test("upstream errors do not keep secrets or response bodies", () => {
  assert.equal(sanitizeUpstreamMessage("HTTP 401"), "HTTP 401")
  assert.equal(sanitizeUpstreamMessage("Response was not JSON (HTTP 500)"), "The upstream service returned an unexpected response.")
  assert.equal(sanitizeUpstreamMessage("Bearer sk_live_abc"), "Request failed")
  assert.equal(sanitizeUpstreamMessage('{"api_key":"secret-value"}'), "Request failed")
  assert.equal(sanitizeUpstreamMessage("upstream said: internal dump of the database"), "Request failed")
})
