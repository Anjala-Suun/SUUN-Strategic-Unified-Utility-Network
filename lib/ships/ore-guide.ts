import "server-only"

import { MissingApiKeyError } from "@/lib/api/http"
import {
  getStarveinBodies,
  getStarveinOccurrences,
  getStarveinOres,
  getStarveinSystems,
} from "@/lib/api/starvein"
import { getUexCommodities, getUexMoons, getUexOrbits, getUexPlanets, getUexStarSystems } from "@/lib/api/uex"
import { groupOrePlaces, type BodyRow, type OccurrenceRow, type OreFound } from "@/lib/ships/ores"

const PLACE_LIMIT = 8

export type OreGuide = {
  source: "STARVEIN" | "UEX" | "unavailable"
  patch: string | null
  note: string | null
  ores: OreFound[]
}

function record(value: unknown): Record<string, unknown> | null {
  if (value && typeof value === "object" && !Array.isArray(value)) return value as Record<string, unknown>
  return null
}

function text(value: unknown): string | null {
  if (typeof value !== "string") return null
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

function rows(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload
  const data = record(payload)?.data
  return Array.isArray(data) ? data : []
}

function patchOf(payload: unknown): string | null {
  return text(record(record(payload)?.meta)?.patchVersion)
}

function rockLabels(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  const labels: string[] = []
  for (const row of value) {
    const label = text(record(row)?.rockLabel)
    if (label) labels.push(label)
  }
  return labels
}

async function fromStarvein(method: "ship" | "roc"): Promise<OreGuide | null> {
  const [orePayload, occurrencePayload, systemPayload] = await Promise.all([
    getStarveinOres(),
    getStarveinOccurrences(),
    getStarveinSystems(),
  ])
  const ores = rows(orePayload).flatMap((row) => {
    const item = record(row)
    const code = text(item?.code)
    const name = text(item?.name_en)
    const allowed = record(item?.mineableBy)?.[method] === true
    return code && name && allowed ? [{ code, name }] : []
  })
  const occurrences: OccurrenceRow[] = rows(occurrencePayload).flatMap((row) => {
    const item = record(row)
    const oreCode = text(item?.oreCode)
    const systemCode = text(item?.systemCode)
    const bodySlug = text(item?.bodySlug)
    const occurrenceMethod = text(item?.method)
    if (!oreCode || !systemCode || !bodySlug || !occurrenceMethod) return []
    return [{ oreCode, systemCode, bodySlug, method: occurrenceMethod, rocks: rockLabels(item?.rockBreakdown) }]
  })
  const systems = rows(systemPayload).flatMap((row) => {
    const item = record(row)
    const code = text(item?.code)
    const name = text(item?.name)
    return code && name ? [{ code, name }] : []
  })
  const needed = [
    ...new Set(
      occurrences.filter((row) => row.method === method).map((row) => row.systemCode.toUpperCase()),
    ),
  ]
  const bodyGroups = await Promise.all(
    needed.map(async (code) => {
      try {
        return rows(await getStarveinBodies(code))
      } catch {
        return []
      }
    }),
  )
  const bodies: BodyRow[] = bodyGroups.flat().flatMap((row) => {
    const item = record(row)
    const slug = text(item?.slug)
    const systemCode = text(item?.systemCode)
    const name = text(item?.name)
    const type = text(item?.type) ?? "other"
    return slug && systemCode && name ? [{ slug, systemCode, name, type }] : []
  })
  const found = groupOrePlaces({ ores, occurrences, systems, bodies, method, placeLimit: PLACE_LIMIT })
  if (found.length === 0) return null
  return {
    source: "STARVEIN",
    patch: patchOf(occurrencePayload) ?? patchOf(orePayload),
    note: null,
    ores: found,
  }
}

function idList(value: unknown): number[] {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is number => typeof item === "number")
}

function byId(
  payload: unknown,
  systems: Map<number, string>,
): Map<number, { name: string; system: string | null; kind: string }> {
  const map = new Map<number, { name: string; system: string | null; kind: string }>()
  for (const row of rows(payload)) {
    const item = record(row)
    const id = typeof item?.id === "number" ? item.id : null
    const name = text(item?.name)
    if (id === null || !name) continue
    const systemId = typeof item?.id_star_system === "number" ? item.id_star_system : null
    const kind = item?.is_asteroid ? "asteroidBelt" : item?.is_lagrange ? "lagrangePoint" : "body"
    map.set(id, {
      name,
      system: text(item?.star_system_name) ?? (systemId === null ? null : (systems.get(systemId) ?? null)),
      kind,
    })
  }
  return map
}

/** ROC and hand gems, from STARVEIN's public method column. Used only to split a UEX fallback. */
const ROC_GEMS = new Set([
  "beradom",
  "carinite",
  "feynmaline",
  "glacosite",
  "jaclium",
  "sadaryx",
  "saldynium",
])

async function fromUex(method: "ship" | "roc"): Promise<OreGuide | null> {
  const [commodities, planets, moons, orbits, systems] = await Promise.all([
    getUexCommodities(),
    getUexPlanets(),
    getUexMoons(),
    getUexOrbits(),
    getUexStarSystems(),
  ])
  const systemNames = new Map(
    rows(systems).flatMap((row) => {
      const item = record(row)
      return typeof item?.id === "number" && text(item.name) ? [[item.id, text(item.name) as string] as const] : []
    }),
  )
  const planetNames = byId(planets, systemNames)
  const moonNames = byId(moons, systemNames)
  const orbitNames = byId(orbits, systemNames)
  const ores: { code: string; name: string }[] = []
  const occurrences: OccurrenceRow[] = []
  const bodyRows: BodyRow[] = []
  const systemRows: { code: string; name: string }[] = []

  for (const row of rows(commodities)) {
    const item = record(row)
    const rawName = text(item?.name)
    const raw = item?.is_raw === 1 || item?.is_raw === true
    const mineral = item?.is_mineral === 1 || item?.is_mineral === true
    if (!rawName || (!raw && !mineral)) continue
    const name = rawName.replace(/\s*\(ore\)\s*$/i, "")
    const gem = ROC_GEMS.has(name.toLowerCase())
    if (method === "roc" ? !gem : gem) continue
    const places = [
      ...idList(item?.ids_planets).map((id) => ({ id, table: planetNames, type: "planet" })),
      ...idList(item?.ids_moons).map((id) => ({ id, table: moonNames, type: "moon" })),
      ...idList(item?.ids_orbits).map((id) => ({ id, table: orbitNames, type: "orbit" })),
    ]
    if (places.length === 0) continue
    const code = name.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 5) || "ORE"
    ores.push({ code: `${code}-${name}`, name })
    for (const place of places) {
      const named = place.table.get(place.id)
      if (!named) continue
      const system = named.system ?? "System not listed"
      const kind = place.type === "orbit" ? named.kind : place.type
      const slug = `${kind}-${place.id}`
      occurrences.push({
        oreCode: `${code}-${name}`,
        systemCode: system.toUpperCase(),
        bodySlug: slug,
        method,
        rocks: [],
      })
      bodyRows.push({ slug, systemCode: system.toUpperCase(), name: named.name, type: kind })
      systemRows.push({ code: system.toUpperCase(), name: system })
    }
    for (const id of idList(item?.ids_star_systems)) {
      const system = systemNames.get(id)
      if (system) systemRows.push({ code: system.toUpperCase(), name: system })
    }
  }

  const found = groupOrePlaces({
    ores,
    occurrences,
    systems: systemRows,
    bodies: bodyRows,
    method,
    placeLimit: PLACE_LIMIT,
  })
  if (found.length === 0) return null
  return {
    source: "UEX",
    patch: null,
    note: "UEX lists planets, moons, and orbits for some raw ores. It does not list rock type.",
    ores: found,
  }
}

export async function loadOreGuide(method: "ship" | "roc"): Promise<OreGuide> {
  try {
    const guide = await fromStarvein(method)
    if (guide) return guide
  } catch (error) {
    if (!(error instanceof MissingApiKeyError)) console.error("STARVEIN ore locations failed")
  }

  try {
    const guide = await fromUex(method)
    if (guide) return guide
  } catch (error) {
    if (!(error instanceof MissingApiKeyError)) console.error("UEX ore locations failed")
  }

  return {
    source: "unavailable",
    patch: null,
    note: "Ore locations did not load. STARVEIN had no places for this method, and UEX did not fill the gap.",
    ores: [],
  }
}
