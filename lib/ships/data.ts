import "server-only"

import { MissingApiKeyError } from "@/lib/api/http"
import { getMotherlodeRockTypes } from "@/lib/api/motherlode"
import {
  getWikiItems,
  getWikiShipMatrix,
  getWikiVehicle,
  getWikiVersion,
} from "@/lib/api/wiki"
import { ARRASTRA_NOTES, VULCAN_NOTES } from "@/lib/ships/brochure"
import { HANGAR, hangarShip, type HangarSlug } from "@/lib/ships/hangar"
import type { CatalogItem, RockPreset } from "@/lib/ships/types"

export type { CatalogItem, RockPreset } from "@/lib/ships/types"

export type ShipCard = {
  slug: HangarSlug
  name: string
  manufacturer: string
  role: string
  concept: boolean
  crew: string
  capacity: string
  version: string | null
  loaded: boolean
  image: string | null
}

export type HardpointRow = {
  label: string
  fit: string
  stock: string
}

export type Recommendation = {
  slot: string
  stock: string
  pick: string
  why: string
  buy: string | null
}

export type ShipPage = {
  slug: HangarSlug
  name: string
  manufacturer: string
  role: string
  size: string
  dimensions: string | null
  crew: string
  capacity: string
  capacityNote: string | null
  concept: boolean
  statusLabel: string
  version: string | null
  hardpoints: HardpointRow[]
  defense: string[]
  utility: string[]
  recommendations: Recommendation[]
  roleNotes: string[]
  miningHeads: CatalogItem[]
  salvageHeads: { name: string; size: number; slots: number }[]
  loaners: { name: string; slug: string }[]
  conceptNotes: string[]
  calculatorHref: string | null
  image: string | null
}

export type CalculatorCatalog = {
  version: string | null
  heads: CatalogItem[]
  modules: CatalogItem[]
  gadgets: CatalogItem[]
  presets: RockPreset[]
  presetNote: string | null
}

type Raw = Record<string, unknown>

function record(value: unknown): Raw | null {
  if (value && typeof value === "object" && !Array.isArray(value)) return value as Raw
  return null
}

function text(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) return value.trim()
  const localized = record(value)
  if (localized && typeof localized.en_EN === "string") return localized.en_EN
  return null
}

function num(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value
  if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) return Number(value)
  return null
}

function mediaUrl(images: unknown): string | null {
  if (!Array.isArray(images)) return null
  for (const row of images) {
    const image = record(row)
    const url = text(image?.thumbnail_url) ?? text(image?.original_url)
    if (url?.startsWith("https://")) return url
  }
  return null
}

function crewLabel(value: unknown): string {
  const crew = record(value)
  const min = num(crew?.min)
  const max = num(crew?.max)
  if (min === null && max === null) return "Crew unknown"
  if (min !== null && max !== null && min !== max) return `${min}–${max}`
  return String(min ?? max)
}

function sizeLabel(min: number | null, max: number | null): string {
  if (min === null && max === null) return "size unknown"
  if (min !== null && max !== null && min !== max) return `S${min}–S${max}`
  return `S${min ?? max}`
}

function modifier(map: unknown, key: string): number {
  const recordMap = record(map)
  const value = num(recordMap?.[key])
  return value ?? 0
}

function buyLine(item: Raw | null): string | null {
  const prices = record(item?.uex_prices)
  const purchase = prices?.purchase
  if (!Array.isArray(purchase)) return null
  let best: { price: number; where: string } | null = null
  for (const row of purchase) {
    const shop = record(row)
    const price = num(shop?.price_buy)
    const where = text(shop?.terminal_name)
    if (price === null || !where) continue
    if (!best || price < best.price) best = { price, where }
  }
  if (!best) return null
  return `${Math.round(best.price).toLocaleString("en-US")} aUEC at ${best.where}`
}

type FlatPort = {
  type: string
  name: string
  min: number | null
  max: number | null
  stock: string | null
  item: Raw | null
  children: FlatPort[]
}

function readPort(value: Raw): FlatPort {
  const sizes = record(value.sizes)
  const item = record(value.equipped_item)
  return {
    type: text(value.type) ?? "",
    name: text(value.name) ?? "",
    min: num(sizes?.min) ?? num(value.installed_size),
    max: num(sizes?.max) ?? num(value.installed_size),
    stock: text(item?.name),
    item,
    children: Array.isArray(value.ports) ? value.ports.map((port) => readPort(record(port) ?? {})) : [],
  }
}

function portsOf(vehicle: Raw): FlatPort[] {
  return Array.isArray(vehicle.ports) ? vehicle.ports.map((port) => readPort(record(port) ?? {})) : []
}

function findPorts(ports: FlatPort[], type: string): FlatPort[] {
  const found: FlatPort[] = []
  for (const port of ports) {
    if (port.type === type) found.push(port)
    found.push(...findPorts(port.children, type))
  }
  return found
}

function hasType(port: FlatPort, type: string): boolean {
  return port.type === type || port.children.some((child) => hasType(child, type))
}

function groupRows(ports: FlatPort[], type: string, label: string): HardpointRow | null {
  const matches = findPorts(ports, type)
  if (matches.length === 0) return null
  const min = matches[0]?.min ?? null
  const max = matches[0]?.max ?? null
  const stocks = [...new Set(matches.map((port) => port.stock).filter((name): name is string => Boolean(name)))]
  return {
    label,
    fit: `${matches.length}× ${sizeLabel(min, max)}`,
    stock: stocks.length ? stocks.join(", ") : "Empty",
  }
}

function powerRate(item: Raw): number {
  const plant = num(record(item.power_plant)?.power_segment_generation) ?? 0
  const states = record(item.resource_network)?.states
  let generated = 0
  if (Array.isArray(states)) {
    for (const state of states) {
      const deltas = record(state)?.deltas
      if (!Array.isArray(deltas)) continue
      for (const delta of deltas) {
        const row = record(delta)
        if (row?.resource === "Power" && row.type === "Generation") {
          generated = Math.max(generated, num(row.rate) ?? 0)
        }
      }
    }
  }
  return Math.max(plant, generated)
}

function classBoost(item: Raw): number {
  const kind = (text(item.class) ?? "").toLowerCase()
  if (kind === "industrial") return 1.08
  if (kind === "civilian") return 1.03
  return 1
}

type Scored = { item: Raw; score: number; why: string }

function bestItem(items: Raw[], size: number, score: (item: Raw) => Scored | null): Scored | null {
  let winner: Scored | null = null
  for (const item of items) {
    if (num(item.size) !== size) continue
    const scored = score(item)
    if (!scored) continue
    if (!winner || scored.score > winner.score) winner = scored
  }
  return winner
}

function dedupeLasers(items: Raw[]): CatalogItem[] {
  const byName = new Map<string, CatalogItem>()
  for (const item of items) {
    if (text(item.classification) !== "Ship.Mining.Gun") continue
    const size = num(item.size)
    const name = text(item.name)
    const laser = record(item.mining_laser)
    const power = num(record(laser?.laser_power)?.max)
    if (size === null || !name || power === null || power < 10) continue
    const next: CatalogItem = {
      id: text(item.uuid) ?? name,
      name,
      size,
      maxPower: power,
      slots: num(laser?.module_slots) ?? 0,
      passive: false,
      powerModifier: 0,
      resistance: modifier(laser?.modifier_map, "resistance"),
      instability: modifier(laser?.modifier_map, "laser_instability"),
      window: modifier(laser?.modifier_map, "optimal_charge_window_size"),
      image: mediaUrl(item.images),
    }
    const current = byName.get(name)
    if (!current || next.maxPower > current.maxPower) byName.set(name, next)
  }
  return [...byName.values()].sort((a, b) => b.maxPower - a.maxPower)
}

function readModules(items: Raw[]): CatalogItem[] {
  return items.flatMap((item) => {
    const mod = record(item.mining_modifier)
    const name = text(item.name)
    if (!mod || !name) return []
    return [
      {
        id: text(item.uuid) ?? name,
        name,
        size: num(item.size) ?? 1,
        maxPower: 0,
        slots: 0,
        passive: text(mod.type) !== "Active",
        powerModifier: num(mod.power_modifier) ?? 0,
        resistance: modifier(mod.modifier_map, "resistance"),
        instability: modifier(mod.modifier_map, "laser_instability"),
        window: modifier(mod.modifier_map, "optimal_charge_window_size"),
        image: mediaUrl(item.images),
      },
    ]
  })
}

function readGadgets(items: Raw[]): CatalogItem[] {
  return items.flatMap((item) => {
    if (text(item.classification) !== "Mining.Gadget") return []
    const mod = record(item.mining_modifier)
    const name = text(item.name)
    if (!name) return []
    return [
      {
        id: text(item.uuid) ?? name,
        name,
        size: 0,
        maxPower: 0,
        slots: 0,
        passive: true,
        powerModifier: 0,
        resistance: modifier(mod?.modifier_map, "resistance"),
        instability: modifier(mod?.modifier_map, "laser_instability"),
        window: modifier(mod?.modifier_map, "optimal_charge_window_size"),
        image: mediaUrl(item.images),
      },
    ]
  })
}

function percentFromUnknown(value: unknown): number | null {
  const direct = num(value)
  if (direct === null) return null
  return direct >= 0 && direct <= 1 ? direct * 100 : direct
}

function readPresets(payload: unknown): RockPreset[] {
  const rows = Array.isArray(payload)
    ? payload
    : Array.isArray(record(payload)?.data)
      ? (record(payload)?.data as unknown[])
      : []
  const presets: RockPreset[] = []
  for (const row of rows) {
    const rock = record(row)
    const name = text(rock?.name) ?? text(rock?.title)
    if (!rock || !name) continue
    const resistance =
      percentFromUnknown(rock.resistance) ??
      percentFromUnknown(record(rock.resistance)?.typical) ??
      percentFromUnknown(rock.typicalResistance) ??
      percentFromUnknown(rock.typical_resistance)
    const instability =
      percentFromUnknown(rock.instability) ??
      percentFromUnknown(record(rock.instability)?.typical) ??
      percentFromUnknown(rock.typicalInstability) ??
      percentFromUnknown(rock.typical_instability)
    if (resistance === null) continue
    const image =
      text(rock.image) ??
      text(rock.imageUrl) ??
      text(rock.thumbnail) ??
      mediaUrl(rock.images)
    presets.push({ name, resistance, instability, image: image?.startsWith("https://") ? image : null })
  }
  return presets.sort((a, b) => a.name.localeCompare(b.name))
}

async function catalogs() {
  const [power, shields, coolers, drives, guns, lasers, modules, gadgets, salvage] = await Promise.all([
    getWikiItems("PowerPlant"),
    getWikiItems("Shield"),
    getWikiItems("Cooler"),
    getWikiItems("QuantumDrive"),
    getWikiItems("WeaponGun"),
    getWikiItems("WeaponMining"),
    getWikiItems("MiningModifier"),
    getWikiItems("Gadget"),
    getWikiItems("SalvageHead"),
  ])
  return { power, shields, coolers, drives, guns, lasers: dedupeLasers(lasers), modules: readModules(modules), gadgets: readGadgets(gadgets), salvage }
}

function recommend(
  slot: string,
  stock: string,
  items: Raw[],
  size: number | null,
  score: (item: Raw) => Scored | null,
): Recommendation | null {
  if (size === null) return null
  const winner = bestItem(items, size, score)
  if (!winner) return null
  return {
    slot,
    stock,
    pick: text(winner.item.name) ?? "Unknown part",
    why: winner.why,
    buy: buyLine(winner.item),
  }
}

function buildFlyable(vehicle: Raw, items: Awaited<ReturnType<typeof catalogs>>, version: string | null): Omit<ShipPage, "slug" | "calculatorHref" | "conceptNotes" | "loaners"> {
  const tree = portsOf(vehicle)
  const hardpoints = [
    groupRows(tree, "PowerPlant", "Power"),
    groupRows(tree, "Shield", "Shields"),
    groupRows(tree, "Cooler", "Coolers"),
    groupRows(tree, "QuantumDrive", "Quantum drive"),
  ].filter((row): row is HardpointRow => Boolean(row))

  const guns = findPorts(tree, "WeaponGun")
  const gimbals = findPorts(tree, "Turret").filter((port) => /gimbal|varipuck/i.test(port.stock ?? port.name))
  const emptyGimbals = gimbals.filter((port) => !hasType(port, "WeaponGun") && !hasType(port, "TractorBeam"))
  const mining = findPorts(tree, "WeaponMining")
  const salvage = findPorts(tree, "SalvageHead")
  const towing = findPorts(tree, "TowingBeam")
  const tractors = findPorts(tree, "TractorBeam")
  const utility: string[] = []
  if (mining[0]) {
    utility.push(
      `Mining laser ${sizeLabel(mining[0].min, mining[0].max)} on one arm. Stock ${mining[0].stock ?? "unknown"}. Only heads in that size range fit.`,
    )
  }
  if (salvage.length) {
    const slots = salvage[0]?.children.filter((child) => child.type === "SalvageModifier").length
    utility.push(
      `${salvage.length} salvage heads, ${sizeLabel(salvage[0]?.min ?? null, salvage[0]?.max ?? null)}. Stock ${salvage[0]?.stock ?? "unknown"}${slots ? `, ${slots} modifier slots on the stock head` : ""}.`,
    )
  }
  if (towing[0]) utility.push(`Towing beam ${sizeLabel(towing[0].min, towing[0].max)}. Stock ${towing[0].stock ?? "unknown"}.`)
  if (tractors[0]) utility.push(`Tractor ${sizeLabel(tractors[0].min, tractors[0].max)}. Stock ${tractors[0].stock ?? "unknown"}.`)

  const defense: string[] = []
  if (guns.length === 0) {
    defense.push("No guns and no turrets. Decoys and noise are the only defensive fittings.")
  } else {
    const stockGuns = [...new Set(guns.map((gun) => gun.stock).filter((name): name is string => Boolean(name)))]
    defense.push(`${guns.length}× ${sizeLabel(guns[0]?.min ?? null, guns[0]?.max ?? null)} guns. Stock ${stockGuns.join(", ") || "empty"}.`)
  }
  if (emptyGimbals.length) {
    const size = emptyGimbals[0]?.max ?? emptyGimbals[0]?.min
    const options = [...items.guns]
      .filter((gun) => num(gun.size) === size)
      .map((gun) => {
        const weapon = record(gun.vehicle_weapon)
        const damage = num(weapon?.damage_per_shot) ?? 0
        const rpm = num(weapon?.rpm) ?? 0
        return { name: text(gun.name), score: damage * rpm }
      })
      .filter((gun): gun is { name: string; score: number } => Boolean(gun.name))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
    defense.push(
      `${emptyGimbals.length}× ${sizeLabel(emptyGimbals[0]?.min ?? null, emptyGimbals[0]?.max ?? null)} gimbals are fitted and empty. Suggested fills, not stock: ${options.map((gun) => gun.name).join(", ") || "no size match in the catalog"}.`,
    )
  }

  const powerPort = findPorts(tree, "PowerPlant")[0]
  const shieldPort = findPorts(tree, "Shield")[0]
  const coolerPort = findPorts(tree, "Cooler")[0]
  const drivePort = findPorts(tree, "QuantumDrive")[0]
  const recommendations = [
    recommend("Power", powerPort?.stock ?? "Empty", items.power, powerPort?.max ?? null, (item) => {
      const rate = powerRate(item)
      if (rate <= 0) return null
      return { item, score: rate * classBoost(item), why: `${rate} power generation. Industrial parts get a small edge when the output is close.` }
    }),
    recommend("Shields", shieldPort?.stock ?? "Empty", items.shields, shieldPort?.max ?? null, (item) => {
      const health = num(record(item.shield)?.max_health)
      if (!health) return null
      return { item, score: health * classBoost(item), why: `${Math.round(health).toLocaleString("en-US")} shield HP.` }
    }),
    recommend("Coolers", coolerPort?.stock ?? "Empty", items.coolers, coolerPort?.max ?? null, (item) => {
      const cooling = num(record(item.cooler)?.coolant_segment_generation)
      if (!cooling) return null
      return { item, score: cooling * classBoost(item), why: `${cooling} coolant generation.` }
    }),
    recommend("Quantum drive", drivePort?.stock ?? "Empty", items.drives, drivePort?.max ?? null, (item) => {
      const fuel = num(record(item.quantum_drive)?.quantum_fuel_requirement)
      if (!fuel || fuel <= 0) return null
      return { item, score: (1 / fuel) * classBoost(item), why: "Lower quantum fuel use, with a small preference for industrial drives." }
    }),
  ].filter((row): row is Recommendation => Boolean(row))

  if (mining[0]) {
    const helix = items.lasers.find((head) => head.size === mining[0]?.max && head.name.startsWith("Helix I"))
    if (helix) {
      recommendations.unshift({
        slot: "Mining head",
        stock: mining[0].stock ?? "Empty",
        pick: helix.name,
        why: `4.10.3 starting point for a resistant rock, not a guarantee. ${helix.maxPower.toLocaleString("en-US")} max power, ${helix.slots} module slots, resistance ${helix.resistance}%. Pair it with Surge and Sabir when the rock is stubborn. Klein-S1 is the no-slot alternative.`,
        buy: null,
      })
    }
  }

  const ore = num(vehicle.ore_capacity)
  const cargo = num(vehicle.cargo_capacity)
  const capacity = ore && ore > 0 ? `${ore} SCU ore` : cargo && cargo > 0 ? `${cargo} SCU cargo` : "Capacity not listed"
  const capacityNote =
    ore && ore > 0
      ? "The headline is ore capacity. This hull has no separate cargo grid."
      : null

  const roleNotes: string[] = []
  if (mining.length) {
    roleNotes.push("Compatible heads are limited to the laser port size. An S2 head does not fit an S1 arm.")
  }
  if (salvage.length) {
    const names = items.salvage
      .filter((item) => text(item.classification) === "Ship.Salvage.Head")
      .map((item) => text(item.name))
      .filter((name): name is string => Boolean(name))
    roleNotes.push(`Salvage heads in the catalog: ${[...new Set(names)].join(", ") || "none listed"}. Trawler trades speed for a large radius. Cinch and Abrade are the usual stock pair.`)
  }
  if (towing.length) roleNotes.push("The job is the tow. The beam port is size-locked, so the recommendation is the stock SafeTow unless a same-size beam appears.")
  if (cargo && cargo >= 100) roleNotes.push("The freight fit favors shield HP and steady power over a combat loadout.")

  return {
    name: text(vehicle.name) ?? "Ship",
    manufacturer: text(record(vehicle.manufacturer)?.name) ?? "Unknown maker",
    role: text(vehicle.role) ?? text(vehicle.career) ?? "Industrial",
    size: text(vehicle.size) ?? `Class ${vehicle.size_class ?? "?"}`,
    dimensions: dimensionLabel(vehicle.dimension),
    crew: crewLabel(vehicle.crew),
    capacity,
    capacityNote,
    concept: false,
    statusLabel: text(vehicle.production_status) ?? "flight-ready",
    version: text(vehicle.version) ?? version,
    hardpoints,
    defense,
    utility,
    recommendations,
    roleNotes,
    miningHeads: mining[0] ? items.lasers.filter((head) => head.size >= (mining[0]?.min ?? 1) && head.size <= (mining[0]?.max ?? 1)) : [],
    salvageHeads: items.salvage
      .filter((item) => text(item.classification) === "Ship.Salvage.Head")
      .map((item) => ({
        name: text(item.name) ?? "Head",
        size: num(item.size) ?? 0,
        slots: Array.isArray(item.ports) ? item.ports.filter((port) => record(port)?.type === "SalvageModifier").length : 0,
      })),
    image: mediaUrl(vehicle.images),
  }
}

function dimensionLabel(value: unknown): string | null {
  const box = record(value)
  const length = num(box?.length)
  const width = num(box?.width ?? box?.beam)
  const height = num(box?.height)
  if (length === null || width === null || height === null) return null
  return `${length} × ${width} × ${height} m`
}

function loanersOf(matrix: Raw | null) {
  if (!Array.isArray(matrix?.loaner)) return []
  return matrix.loaner.flatMap((row) => {
    const loaner = record(row)
    const name = text(loaner?.name)
    const slug = text(loaner?.slug)
    return name && slug ? [{ name, slug }] : []
  })
}

function buildConcept(matrix: Raw, notes: string[], version: string | null, slug: HangarSlug): ShipPage {
  const name = text(matrix.name) ?? slug
  return {
    slug,
    name,
    manufacturer: text(record(matrix.manufacturer)?.name) ?? "Unknown maker",
    role: Array.isArray(matrix.foci)
      ? matrix.foci.map((focus) => text(focus)).filter((focus): focus is string => Boolean(focus)).join(" · ")
      : "Concept",
    size: text(matrix.size) ?? "Unknown",
    dimensions: dimensionLabel(matrix.dimension ?? matrix.sizes),
    crew: crewLabel(matrix.crew),
    capacity: num(matrix.cargo_capacity) ? `${num(matrix.cargo_capacity)} SCU` : "Capacity not listed",
    capacityNote: "Ship Matrix cargo figure. Brochure splits, where we have them, are in the concept notes.",
    concept: true,
    statusLabel: text(matrix.production_status) ?? "in-concept",
    version,
    hardpoints: [],
    defense: ["Live hardpoints are not in the vehicle API. Defense notes below are brochure or tools wording, and they disagree in places."],
    utility: [],
    recommendations: [],
    roleNotes: ["Recommendations stay high level until the ship is flyable and the Wiki vehicle record exists."],
    miningHeads: [],
    salvageHeads: [],
    loaners: loanersOf(matrix),
    conceptNotes: notes,
    calculatorHref: slug === "arrastra" ? "/ships/arrastra/calculator" : null,
    image: mediaUrl(matrix.images),
  }
}

export async function loadHangar(): Promise<{ version: string | null; cards: ShipCard[] }> {
  const version = await getWikiVersion().catch(() => null)
  const cards = await Promise.all(
    HANGAR.map(async (ship): Promise<ShipCard> => {
      try {
        if (ship.wikiSlug) {
          const vehicle = await getWikiVehicle(ship.wikiSlug)
          if (!vehicle) throw new Error("missing")
          const ore = num(vehicle.ore_capacity)
          const cargo = num(vehicle.cargo_capacity)
          return {
            slug: ship.slug,
            name: text(vehicle.name) ?? ship.matrixName,
            manufacturer: text(record(vehicle.manufacturer)?.name) ?? "Unknown maker",
            role: text(vehicle.role) ?? "Industrial",
            concept: false,
            crew: crewLabel(vehicle.crew),
            capacity: ore && ore > 0 ? `${ore} SCU ore` : `${cargo ?? 0} SCU`,
            version: text(vehicle.version) ?? version,
            loaded: true,
            image: mediaUrl(vehicle.images),
          }
        }
        const matrix = await getWikiShipMatrix(ship.matrixName)
        if (!matrix) throw new Error("missing")
        return {
          slug: ship.slug,
          name: text(matrix.name) ?? ship.matrixName,
          manufacturer: text(record(matrix.manufacturer)?.name) ?? "Unknown maker",
          role: Array.isArray(matrix.foci)
            ? matrix.foci.map((focus) => text(focus)).filter(Boolean).join(" · ")
            : "Concept",
          concept: true,
          crew: crewLabel(matrix.crew),
          capacity: `${num(matrix.cargo_capacity) ?? "?"} SCU`,
          version,
          loaded: true,
          image: mediaUrl(matrix.images),
        }
      } catch {
        return {
          slug: ship.slug,
          name: ship.matrixName,
          manufacturer: "Specs did not load",
          role: ship.concept ? "Concept" : "Industrial",
          concept: ship.concept,
          crew: "—",
          capacity: "—",
          version,
          loaded: false,
          image: null,
        }
      }
    }),
  )
  return { version, cards }
}

export async function loadShip(slug: string): Promise<ShipPage | null> {
  const ship = hangarShip(slug)
  if (!ship) return null
  const version = await getWikiVersion().catch(() => null)
  if (!ship.wikiSlug) {
    const matrix = await getWikiShipMatrix(ship.matrixName)
    if (!matrix) return null
    const notes = ship.slug === "arrastra" ? ARRASTRA_NOTES : VULCAN_NOTES
    return buildConcept(matrix, notes, version, ship.slug)
  }
  const vehicle = await getWikiVehicle(ship.wikiSlug)
  if (!vehicle) return null
  const items = await catalogs()
  const page = buildFlyable(vehicle, items, version)
  return {
    ...page,
    slug: ship.slug,
    loaners: [],
    conceptNotes: [],
    calculatorHref: ship.slug === "prospector" ? "/ships/prospector/calculator" : null,
  }
}

export async function loadCalculatorCatalog(): Promise<CalculatorCatalog> {
  const version = await getWikiVersion().catch(() => null)
  const [laserRows, moduleRows, gadgetRows] = await Promise.all([
    getWikiItems("WeaponMining"),
    getWikiItems("MiningModifier"),
    getWikiItems("Gadget"),
  ])
  let presets: RockPreset[] = []
  let presetNote: string | null = null
  try {
    presets = readPresets(await getMotherlodeRockTypes())
    if (presets.length === 0) presetNote = "Motherlode responded, but no rock presets could be read."
  } catch (error) {
    presetNote =
      error instanceof MissingApiKeyError
        ? "Rock presets need MOTHERLODE_API_KEY. You can still type mass and resistance from the scanner."
        : "Rock presets did not load. You can still type mass and resistance from the scanner."
  }
  return {
    version,
    heads: dedupeLasers(laserRows).filter((head) => head.size === 1),
    modules: readModules(moduleRows),
    gadgets: readGadgets(gadgetRows),
    presets,
    presetNote,
  }
}
