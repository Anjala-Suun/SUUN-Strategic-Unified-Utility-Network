/**
 * User-agent tokens for AI crawlers, scrapers, and headless browsers.
 * Match is case-insensitive and substring-based. curl is intentionally absent
 * so health checks can call /status. Normal browser and Vercel agents are allowed.
 */
export const BLOCKED_UA_TOKENS = [
  "gptbot",
  "chatgpt-user",
  "oai-searchbot",
  "claudebot",
  "claude-web",
  "anthropic-ai",
  "ccbot",
  "google-extended",
  "perplexitybot",
  "bytespider",
  "firecrawl",
  "cohere-ai",
  "amazonbot",
  "applebot-extended",
  "diffbot",
  "meta-externalagent",
  "facebookbot",
  "imagesiftbot",
  "omgili",
  "petalbot",
  "semrushbot",
  "ahrefsbot",
  "mj12bot",
  "dotbot",
  "dataforseobot",
  "python-requests",
  "scrapy",
  "aiohttp",
  "go-http-client",
  "libwww-perl",
  "headless",
  "headlesschrome",
  "phantomjs",
  "selenium",
  "puppeteer",
  "playwright",
] as const

export function isBlockedUserAgent(userAgent: string | null): boolean {
  if (!userAgent || userAgent.trim().length === 0) return true
  const agent = userAgent.toLowerCase()
  if (agent.includes("vercel")) return false
  return BLOCKED_UA_TOKENS.some((token) => agent.includes(token))
}
