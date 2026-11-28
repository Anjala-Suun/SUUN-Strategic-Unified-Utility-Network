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

export async function probeStarveinOres(): Promise<string> {
  const token = requireEnv("STARVEIN_API_KEY")
  const payload = await cachedJson({
    url: `${BASE}/ores`,
    revalidate: CACHE_SECONDS.status,
    headers: { Authorization: `Bearer ${token}` },
  })
  const record = payload && typeof payload === "object" ? (payload as Record<string, unknown>) : {}
  const data = record.data
  const count = Array.isArray(data) ? data.length : null
  const patch = record.meta && typeof record.meta === "object" ? (record.meta as Record<string, unknown>).patchVersion : null
  const patchNote = typeof patch === "string" ? ` Patch tag ${patch}.` : ""
  return count === null ? `Ore catalog responded.${patchNote}` : `Ore catalog responded (${count}).${patchNote}`
}
