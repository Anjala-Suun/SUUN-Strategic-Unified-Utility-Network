import "server-only"

import { CACHE_SECONDS } from "@/lib/api/cache"
import { cachedJson } from "@/lib/api/http"

const BASE = "https://api.star-citizen.wiki"

export async function probeWiki(): Promise<string> {
  const payload = await cachedJson({
    url: `${BASE}/api/game-versions/default`,
    revalidate: CACHE_SECONDS.reference,
  })
  const record = payload && typeof payload === "object" ? (payload as Record<string, unknown>) : {}
  const data = record.data && typeof record.data === "object" ? (record.data as Record<string, unknown>) : {}
  const code = typeof data.code === "string" ? data.code : null
  return code ? `Default game version ${code}.` : "Default game version responded."
}
