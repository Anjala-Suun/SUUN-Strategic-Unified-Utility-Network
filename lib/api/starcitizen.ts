import "server-only"

import { CACHE_SECONDS } from "@/lib/api/cache"
import { cachedJson, requireEnv } from "@/lib/api/http"
import { parseMembers, parseMemberTotal, parseOrganization, type OrgMember, type OrgProfile } from "@/lib/api/parse"
import { starCitizenUrl } from "@/lib/api/sc-url"
import { handleIsValid, readCitizenPage, readCitizenProfile, type CitizenProfile } from "@/lib/auth/rsi"
import { ORG_SID } from "@/lib/org"

const PAGE_SIZE = 32
const MAX_PAGES = 8

export type Roster = {
  members: OrgMember[]
  total: number | null
  truncated: boolean
}

async function scJson(path: string, revalidate: number): Promise<unknown> {
  const key = requireEnv("SC_API_KEY")
  return cachedJson({
    url: starCitizenUrl(path),
    revalidate,
    headers: { "x-api-key": key },
  })
}

export async function getOrganization(): Promise<OrgProfile> {
  const payload = await scJson(`/v2/organizations/${ORG_SID}`, CACHE_SECONDS.org)
  return parseOrganization(payload)
}

export async function getRoster(): Promise<Roster> {
  const members: OrgMember[] = []
  const seen = new Set<string>()
  let total: number | null = null
  let truncated = false

  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const payload = await scJson(
      `/v2/organizations/${ORG_SID}/members?page=${page}`,
      CACHE_SECONDS.roster,
    )
    total = parseMemberTotal(payload) ?? total
    const batch = parseMembers(payload)
    if (batch.length === 0) break

    let added = 0
    for (const member of batch) {
      const key = member.handle.toLowerCase()
      if (seen.has(key)) continue
      seen.add(key)
      members.push(member)
      added += 1
    }

    if (added === 0 || batch.length < PAGE_SIZE) break
    if (page === MAX_PAGES) truncated = true
  }

  if (total !== null && members.length >= total) truncated = false
  return { members, total, truncated }
}

const RSI_ORIGIN = "https://robertsspaceindustries.com"

export class CitizenNotFoundError extends Error {
  constructor() {
    super("Citizen not found")
    this.name = "CitizenNotFoundError"
  }
}

export async function getCitizen(handle: string): Promise<CitizenProfile> {
  if (!handleIsValid(handle)) throw new Error("Invalid handle")
  let apiProfile: CitizenProfile | null = null
  try {
    const key = requireEnv("SC_API_KEY")
    const response = await fetch(starCitizenUrl(`/v2/users/${encodeURIComponent(handle)}`), {
      headers: { Accept: "application/json", "x-api-key": key },
      cache: "no-store",
    })
    if (response.status !== 404) {
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      apiProfile = readCitizenProfile(await response.json())
      if (apiProfile.bio) return apiProfile
    }
  } catch {
    // The public citizen page is the live source when the API read fails.
  }

  try {
    const live = await getCitizenPage(handle)
    return {
      bio: live.bio || apiProfile?.bio || "",
      orgSids: live.orgSids.length > 0 ? live.orgSids : (apiProfile?.orgSids ?? []),
    }
  } catch (error) {
    if (apiProfile) return apiProfile
    throw error
  }
}

function citizenPageUrl(handle: string, location?: string, base?: URL): URL {
  const url = location ? new URL(location, base) : new URL(`/citizens/${encodeURIComponent(handle)}`, RSI_ORIGIN)
  if (url.origin !== RSI_ORIGIN) throw new Error("Refusing citizen page host")
  const path = url.pathname.replace(/\/+$/, "")
  const allowed = [`/citizens/${handle}`, `/en/citizens/${handle}`]
  if (!allowed.includes(path)) throw new Error("Refusing citizen page path")
  url.search = ""
  url.hash = ""
  return url
}

export async function getCitizenPage(handle: string): Promise<CitizenProfile> {
  if (!handleIsValid(handle)) throw new Error("Invalid handle")
  let url = citizenPageUrl(handle)
  for (let hop = 0; hop < 3; hop += 1) {
    const response = await fetch(url, {
      headers: { Accept: "text/html" },
      cache: "no-store",
      redirect: "manual",
    })
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location")
      if (!location) throw new Error(`HTTP ${response.status}`)
      url = citizenPageUrl(handle, location, url)
      continue
    }
    if (response.status === 404) throw new CitizenNotFoundError()
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return readCitizenPage(await response.text())
  }
  throw new Error("HTTP 301")
}

export async function probeStarCitizen(): Promise<string> {
  const payload = await scJson("/v2/me", CACHE_SECONDS.status)
  const record = payload && typeof payload === "object" ? (payload as Record<string, unknown>) : {}
  const data =
    record.data && typeof record.data === "object" ? (record.data as Record<string, unknown>) : {}
  const remaining = data.dailyRequestsRemaining
  if (typeof remaining === "number") {
    return `Key accepted. Live-refresh quota remaining: ${remaining}. Cached reads do not spend it.`
  }
  return "Key accepted. Cached reads do not spend the daily live-refresh quota."
}

