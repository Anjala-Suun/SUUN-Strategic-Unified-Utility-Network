const HANDLE = /^[A-Za-z0-9][A-Za-z0-9_-]{1,59}$/
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

export function normalizeHandle(value: string): string {
  return value.trim().replace(/^@/, "")
}

export function handleIsValid(value: string): boolean {
  return HANDLE.test(value)
}

export function makeVerifyCode(): string {
  const bytes = new Uint8Array(6)
  crypto.getRandomValues(bytes)
  let body = ""
  for (const byte of bytes) body += CODE_ALPHABET[byte % CODE_ALPHABET.length]
  return `SUUN-${body}`
}

export function bioHasCode(bio: string, code: string): boolean {
  const escaped = code.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  return new RegExp(`(^|[^A-Za-z0-9])${escaped}([^A-Za-z0-9]|$)`).test(bio)
}

export type CitizenProfile = {
  bio: string
  orgSids: string[]
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (value && typeof value === "object" && !Array.isArray(value)) return value as Record<string, unknown>
  return null
}

function text(value: unknown): string | null {
  if (typeof value !== "string") return null
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

function pushSid(sids: string[], value: unknown) {
  const record = asRecord(value)
  const sid = text(record?.sid) ?? text(record?.symbol)
  if (sid) sids.push(sid)
}

export function readCitizenProfile(payload: unknown): CitizenProfile {
  const root = asRecord(payload)
  const data = asRecord(root?.data) ?? root ?? {}
  const profile = asRecord(data.profile) ?? data
  const page = asRecord(profile.page)
  const bio = [text(profile.bio), text(page?.bio), text(profile.description)].filter(Boolean).join("\n")
  const orgSids: string[] = []
  pushSid(orgSids, data.organization ?? profile.organization)
  for (const group of [data.affiliation, profile.affiliation, data.organizations, profile.organizations]) {
    if (!Array.isArray(group)) continue
    for (const row of group) pushSid(orgSids, row)
  }
  return { bio, orgSids }
}

export function listsOrg(sids: string[], sid: string): boolean {
  const wanted = sid.toLowerCase()
  return sids.some((item) => item.toLowerCase() === wanted)
}
