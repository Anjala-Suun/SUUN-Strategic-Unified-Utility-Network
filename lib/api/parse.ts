import { ORG_NAME, ORG_SID } from "../org"

export type OrgProfile = {
  name: string
  registeredName: string | null
  logoUrl: string | null
  memberCount: number | null
  headline: string | null
  updatedAt: string | null
  sid: string
}

export type OrgMember = {
  handle: string
  display: string
  rank: string
  avatarUrl: string | null
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>
  }
  return null
}

function text(value: unknown): string | null {
  if (typeof value !== "string") return null
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

function findString(record: Record<string, unknown>, keys: string[]): string | null {
  for (const key of keys) {
    const value = text(record[key])
    if (value) return value
  }
  return null
}

function findNumber(record: Record<string, unknown>, keys: string[]): number | null {
  for (const key of keys) {
    const value = record[key]
    if (typeof value === "number" && Number.isFinite(value)) return value
    if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) {
      return Number(value)
    }
  }
  return null
}

function stripTags(value: string): string {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

function readHeadline(value: unknown): string | null {
  const direct = text(value)
  if (direct) return stripTags(direct)
  const record = asRecord(value)
  if (!record) return null
  const nested = findString(record, ["plaintext", "plain", "text", "html", "value"])
  return nested ? stripTags(nested) : null
}

function absoluteAsset(value: string | null): string | null {
  if (!value) return null
  if (value.startsWith("https://") || value.startsWith("http://")) return value
  if (value.startsWith("//")) return `https:${value}`
  if (value.startsWith("/")) return `https://robertsspaceindustries.com${value}`
  return null
}

function unwrap(payload: unknown): { root: Record<string, unknown>; envelope: Record<string, unknown> } {
  const envelope = asRecord(payload) ?? {}
  const data = asRecord(envelope.data) ?? envelope
  const info = asRecord(data.info)
  return { root: info ?? data, envelope }
}

export function parseOrganization(payload: unknown): OrgProfile {
  const { root, envelope } = unwrap(payload)
  const sources = [root, asRecord(root.organization) ?? {}, envelope]
  const registeredName =
    sources.map((source) => findString(source, ["name", "title"])).find(Boolean) ?? null
  const logoUrl =
    sources
      .map((source) => absoluteAsset(findString(source, ["logo", "logoUrl", "logo_url", "icon"])))
      .find(Boolean) ?? null
  const memberCount =
    sources
      .map((source) =>
        findNumber(source, ["memberCount", "member_count", "membersCount", "members_count", "members"]),
      )
      .find((value) => value !== null && value !== undefined) ?? null
  const headline =
    sources
      .map((source) => readHeadline(source.headline ?? source.motto ?? source.tagline))
      .find(Boolean) ?? null
  const sid = sources.map((source) => findString(source, ["sid", "symbol"])).find(Boolean) ?? ORG_SID
  const updatedAt = text(envelope.updatedAt) ?? text(root.updatedAt)

  return {
    name: ORG_NAME,
    registeredName,
    logoUrl,
    memberCount,
    headline,
    updatedAt,
    sid,
  }
}

function readRank(value: unknown): string {
  const direct = text(value)
  if (direct) return direct
  const record = asRecord(value)
  if (!record) return "Member"
  return findString(record, ["name", "title", "value", "rank"]) ?? "Member"
}

function parseMember(value: unknown): OrgMember | null {
  const record = asRecord(value)
  if (!record) return null
  const handle = findString(record, ["handle", "nickname", "username"])
  if (!handle) return null
  const display = findString(record, ["display", "displayname", "displayName", "display_name"]) ?? handle
  const avatarUrl = absoluteAsset(
    findString(record, ["avatar", "avatarUrl", "avatar_url", "image", "portrait", "icon"]),
  )
  return {
    handle,
    display,
    rank: readRank(record.rank ?? record.rankName ?? record.rank_name),
    avatarUrl,
  }
}

function collectArrays(value: unknown, depth = 0): unknown[][] {
  if (depth > 5 || value == null) return []
  if (Array.isArray(value)) return [value]
  const record = asRecord(value)
  if (!record) return []
  const nested: unknown[][] = []
  for (const key of ["members", "results", "items", "records", "data"]) {
    if (key in record) nested.push(...collectArrays(record[key], depth + 1))
  }
  return nested
}

export function parseMembers(payload: unknown): OrgMember[] {
  const arrays = collectArrays(payload)
  for (const list of arrays) {
    const members = list
      .map(parseMember)
      .filter((member): member is OrgMember => member !== null)
    if (members.length > 0) return members
  }
  return []
}

export function parseMemberTotal(payload: unknown): number | null {
  const envelope = asRecord(payload) ?? {}
  const data = asRecord(envelope.data) ?? envelope
  const sources = [data, envelope, asRecord(data.pagination) ?? {}, asRecord(envelope.meta) ?? {}]
  return (
    sources
      .map((source) => findNumber(source, ["total", "totalCount", "total_count", "memberCount", "member_count"]))
      .find((value) => value !== null && value !== undefined) ?? null
  )
}

export function namesMatch(registeredName: string | null, canonicalName: string): boolean {
  if (!registeredName) return true
  const normalize = (value: string) =>
    value
      .toLowerCase()
      .replace(/^suun\s*[-–—:]\s*/, "")
      .replace(/\s+/g, " ")
      .trim()
  return normalize(registeredName) === normalize(canonicalName)
}
