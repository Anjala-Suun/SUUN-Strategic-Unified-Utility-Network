import "server-only"

import { errorText, MissingApiKeyError } from "@/lib/api/http"
import { probeMotherlode, probeMotherlodeMining } from "@/lib/api/motherlode"
import { probeStarCitizen } from "@/lib/api/starcitizen"
import { probeStarvein, probeStarveinOres } from "@/lib/api/starvein"
import { probeUex } from "@/lib/api/uex"
import { probeWiki, probeWikiVehicles } from "@/lib/api/wiki"

export type SourceState = "ok" | "missing_key" | "error"

export type SourceProbe = {
  id: string
  name: string
  endpoint: string
  requiresKey: string | null
  state: SourceState
  detail: string
  latencyMs: number | null
}

const SOURCES: {
  id: string
  name: string
  endpoint: string
  requiresKey: string | null
  run: () => Promise<string>
}[] = [
  {
    id: "starcitizen",
    name: "Unofficial Star Citizen API",
    endpoint: "GET /v2/me",
    requiresKey: "SC_API_KEY",
    run: probeStarCitizen,
  },
  {
    id: "uex",
    name: "UEX Corp API 2.0",
    endpoint: "GET /2.0/star_systems",
    requiresKey: "UEX_API_TOKEN",
    run: probeUex,
  },
  {
    id: "starvein",
    name: "STARVEIN",
    endpoint: "GET /api/v1/star-systems",
    requiresKey: "STARVEIN_API_KEY",
    run: probeStarvein,
  },
  {
    id: "motherlode",
    name: "Motherlode",
    endpoint: "GET /api/public/v1/rock-types",
    requiresKey: "MOTHERLODE_API_KEY",
    run: probeMotherlode,
  },
  {
    id: "wiki",
    name: "Star Citizen Wiki API",
    endpoint: "GET /api/game-versions/default",
    requiresKey: null,
    run: probeWiki,
  },
  {
    id: "wiki-vehicles",
    name: "Star Citizen Wiki vehicles",
    endpoint: "GET /api/vehicles/misc-prospector",
    requiresKey: null,
    run: probeWikiVehicles,
  },
  {
    id: "motherlode-mining",
    name: "Motherlode mining catalog",
    endpoint: "GET /api/public/v1/mining-lasers",
    requiresKey: "MOTHERLODE_API_KEY",
    run: probeMotherlodeMining,
  },
  {
    id: "starvein-ores",
    name: "STARVEIN ores",
    endpoint: "GET /api/v1/ores",
    requiresKey: "STARVEIN_API_KEY",
    run: probeStarveinOres,
  },
]

async function runProbe(source: (typeof SOURCES)[number]): Promise<SourceProbe> {
  if (source.requiresKey && !process.env[source.requiresKey]?.trim()) {
    return {
      id: source.id,
      name: source.name,
      endpoint: source.endpoint,
      requiresKey: source.requiresKey,
      state: "missing_key",
      detail: `Set ${source.requiresKey} on the server. This check did not call the API.`,
      latencyMs: null,
    }
  }

  const started = Date.now()
  try {
    const detail = await source.run()
    return {
      id: source.id,
      name: source.name,
      endpoint: source.endpoint,
      requiresKey: source.requiresKey,
      state: "ok",
      detail,
      latencyMs: Date.now() - started,
    }
  } catch (error) {
    return {
      id: source.id,
      name: source.name,
      endpoint: source.endpoint,
      requiresKey: source.requiresKey,
      state: error instanceof MissingApiKeyError ? "missing_key" : "error",
      detail: errorText(error),
      latencyMs: Date.now() - started,
    }
  }
}

export async function probeSources(): Promise<SourceProbe[]> {
  return Promise.all(SOURCES.map(runProbe))
}
