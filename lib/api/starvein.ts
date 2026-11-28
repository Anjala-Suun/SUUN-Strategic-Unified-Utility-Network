import "server-only"

import { CACHE_SECONDS } from "@/lib/api/cache"
import { cachedJson, requireEnv } from "@/lib/api/http"

const BASE = "https://starvein.app/api/v1"

export async function probeStarvein(): Promise<string> {
  const token = requireEnv("STARVEIN_API_KEY")
  const payload = await cachedJson({
    url: `${BASE}/star-systems`,
    revalidate: CACHE_SECONDS.status,
    headers: { Authorization: `Bearer ${token}` },
  })
  const record = payload && typeof payload === "object" ? (payload as Record<string, unknown>) : {}
  const data = record.data
  const count = Array.isArray(data) ? data.length : null
  return count === null ? "Star systems responded." : `Star systems responded (${count}).`
}
