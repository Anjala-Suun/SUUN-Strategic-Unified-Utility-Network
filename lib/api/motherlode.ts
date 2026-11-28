import "server-only"

import { CACHE_SECONDS } from "@/lib/api/cache"
import { cachedJson, requireEnv } from "@/lib/api/http"

const BASE = "https://cryon.rocks/api/public/v1"

export async function probeMotherlode(): Promise<string> {
  const token = requireEnv("MOTHERLODE_API_KEY")
  const payload = await cachedJson({
    url: `${BASE}/rock-types`,
    revalidate: CACHE_SECONDS.status,
    headers: { Authorization: `Bearer ${token}` },
  })
  const count = Array.isArray(payload) ? payload.length : null
  return count === null ? "Rock types responded." : `Rock types responded (${count}).`
}
