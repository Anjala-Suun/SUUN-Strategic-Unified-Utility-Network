import "server-only"

import { CACHE_SECONDS } from "@/lib/api/cache"
import { cachedJson, requireEnv } from "@/lib/api/http"

const BASE = "https://api.uexcorp.uk/2.0"

async function uexJson(path: string): Promise<unknown> {
  const token = requireEnv("UEX_API_TOKEN")
  return cachedJson({
    url: `${BASE}${path}`,
    revalidate: CACHE_SECONDS.catalog,
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
  })
}

export async function getUexCommodities(): Promise<unknown> {
  return uexJson("/commodities")
}

export async function getUexPlanets(): Promise<unknown> {
  return uexJson("/planets")
}

export async function getUexMoons(): Promise<unknown> {
  return uexJson("/moons")
}

export async function getUexOrbits(): Promise<unknown> {
  return uexJson("/orbits")
}

export async function getUexStarSystems(): Promise<unknown> {
  return uexJson("/star_systems")
}

export async function probeUex(): Promise<string> {
  const token = requireEnv("UEX_API_TOKEN")
  const payload = await cachedJson({
    url: `${BASE}/star_systems`,
    revalidate: CACHE_SECONDS.status,
    headers: { Authorization: `Bearer ${token}` },
  })
  const record = payload && typeof payload === "object" ? (payload as Record<string, unknown>) : {}
  if (record.status && record.status !== "ok") {
    throw new Error("HTTP 502")
  }
  const count = Array.isArray(record.data) ? record.data.length : null
  return count === null ? "Star systems catalog responded." : `Star systems catalog responded (${count}).`
}
