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

export async function getMotherlodeRockTypes(): Promise<unknown> {
  const token = requireEnv("MOTHERLODE_API_KEY")
  return cachedJson({
    url: `${BASE}/rock-types`,
    revalidate: CACHE_SECONDS.catalog,
    headers: { Authorization: `Bearer ${token}` },
  })
}

export async function probeMotherlodeMining(): Promise<string> {
  const token = requireEnv("MOTHERLODE_API_KEY")
  const payload = await cachedJson({
    url: `${BASE}/mining-lasers`,
    revalidate: CACHE_SECONDS.status,
    headers: { Authorization: `Bearer ${token}` },
  })
  const rows = Array.isArray(payload)
    ? payload
    : Array.isArray((payload as { data?: unknown }).data)
      ? (payload as { data: unknown[] }).data
      : null
  return rows === null ? "Mining laser catalog responded." : `Mining laser catalog responded (${rows.length}).`
}
