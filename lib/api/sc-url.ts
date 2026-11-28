const ORIGIN = "https://api.starcitizen-api.com"

/**
 * Build a v2 URL on the unofficial Star Citizen API.
 * `refresh=true` forces a live RSI scrape and spends daily quota, so this
 * client refuses it and strips any other `refresh` flag.
 */
export function starCitizenUrl(path: string): string {
  const url = new URL(path, ORIGIN)
  if (url.origin !== ORIGIN) {
    throw new Error("Star Citizen API client only calls api.starcitizen-api.com")
  }
  if (!url.pathname.startsWith("/v2/") && url.pathname !== "/v2") {
    throw new Error("Star Citizen API client only calls v2 routes")
  }
  if (url.searchParams.get("refresh") === "true") {
    throw new Error("Refusing to call the Star Citizen API with refresh=true")
  }
  url.searchParams.delete("refresh")
  return url.toString()
}
