import "server-only"

import { CACHE_SECONDS } from "@/lib/api/cache"
import { cachedJson, requireEnv } from "@/lib/api/http"

const BASE = "https://api.uexcorp.uk/2.0"

export async function probeUex(): Promise<string> {
  const token = requireEnv("UEX_API_TOKEN")
  const payload = await cachedJson({
    url: `${BASE}/star_systems`,
    revalidate: CACHE_SECONDS.status,
    headers: { Authorization: `Bearer ${token}` },
  })
  const record = payload && typeof payload === "object" ? (payload as Record<string, unknown>) : {}
  if (record.status && record.status !== "ok") {
    throw new Error(`UEX status ${String(record.status)}`)
  }
  const count = Array.isArray(record.data) ? record.data.length : null
  return count === null ? "Star systems catalog responded." : `Star systems catalog responded (${count}).`
}
