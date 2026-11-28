import "server-only"

import { CACHE_SECONDS } from "@/lib/api/cache"
import { cachedJson } from "@/lib/api/http"

const BASE = "https://api.star-citizen.wiki"

export { BASE as WIKI_API }

function asRecord(value: unknown): Record<string, unknown> | null {
  if (value && typeof value === "object" && !Array.isArray(value)) return value as Record<string, unknown>
  return null
}

export async function wikiJson(path: string): Promise<unknown> {
  return cachedJson({
    url: `${BASE}${path}`,
    revalidate: CACHE_SECONDS.catalog,
  })
}

export async function getWikiVersion(): Promise<string | null> {
  const payload = await wikiJson("/api/game-versions/default")
  const data = asRecord(asRecord(payload)?.data)
  return typeof data?.code === "string" ? data.code : null
}

export async function getWikiVehicle(slug: string): Promise<Record<string, unknown> | null> {
  const payload = await wikiJson(`/api/vehicles/${encodeURIComponent(slug)}`)
  return asRecord(asRecord(payload)?.data)
}

export async function getWikiShipMatrix(name: string): Promise<Record<string, unknown> | null> {
  const payload = await wikiJson(
    `/api/shipmatrix/vehicles?filter[name]=${encodeURIComponent(name)}&page[size]=5`,
  )
  const data = asRecord(payload)?.data
  if (!Array.isArray(data) || data.length === 0) return null
  const match =
    data.find((row) => asRecord(row)?.name === name) ??
    data.find((row) => String(asRecord(row)?.name ?? "").toLowerCase() === name.toLowerCase())
  return asRecord(match) ?? asRecord(data[0])
}

export async function getWikiItems(type: string): Promise<Record<string, unknown>[]> {
  const rows: Record<string, unknown>[] = []
  for (let page = 1; page <= 3; page += 1) {
    const payload = await wikiJson(
      `/api/items?filter[type]=${encodeURIComponent(type)}&page[size]=100&page[number]=${page}`,
    )
    const record = asRecord(payload)
    const data = record?.data
    if (!Array.isArray(data) || data.length === 0) break
    for (const row of data) {
      const item = asRecord(row)
      if (item) rows.push(item)
    }
    const last = asRecord(record?.meta)?.last_page
    if (typeof last === "number" && page >= last) break
  }
  return rows
}

export async function probeWikiVehicles(): Promise<string> {
  const vehicle = await getWikiVehicle("misc-prospector")
  const name = typeof vehicle?.name === "string" ? vehicle.name : "Vehicle"
  const version = typeof vehicle?.version === "string" ? vehicle.version : "an unknown patch"
  return `${name} vehicle record responded for ${version}.`
}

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
