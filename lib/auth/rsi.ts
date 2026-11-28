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

const SID = /^[A-Za-z0-9][A-Za-z0-9_-]{1,40}$/

function addSid(sids: string[], value: unknown) {
  const sid = text(value)
  if (sid && SID.test(sid)) sids.push(sid)
}

function collectOrg(node: unknown, sids: string[], depth = 0) {
  if (depth > 4) return
  const record = asRecord(node)
  if (!record) return
  addSid(sids, record.sid ?? record.symbol)
  addSid(sids, asRecord(record.info)?.sid)
  if (record.organization) collectOrg(record.organization, sids, depth + 1)
  for (const key of ["affiliations", "affiliation", "organizations"]) {
    const group = record[key]
    if (!Array.isArray(group)) continue
    for (const row of group) collectOrg(row, sids, depth + 1)
  }
}

function unique(values: string[]): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const value of values) {
    const key = value.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    out.push(value)
  }
  return out
}

export function decodeEntities(value: string): string {
  const named: Record<string, string> = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    nbsp: " ",
  }
  return value.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (entity, body: string) => {
    const token = body.toLowerCase()
    if (token.startsWith("#x")) {
      const code = Number.parseInt(token.slice(2), 16)
      return Number.isFinite(code) ? String.fromCodePoint(code) : entity
    }
    if (token.startsWith("#")) {
      const code = Number.parseInt(token.slice(1), 10)
      return Number.isFinite(code) ? String.fromCodePoint(code) : entity
    }
    return named[token] ?? entity
  })
}

export function htmlToText(value: string): string {
  const withBreaks = value.replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>/gi, "\n")
  const stripped = withBreaks.replace(/<[^>]*>/g, "")
  return decodeEntities(stripped).replace(/[ \t]+\n/g, "\n").replace(/[ \t]{2,}/g, " ").trim()
}

function profileBio(profile: Record<string, unknown>): string {
  const page = asRecord(profile.page)
  const bio = asRecord(profile.bio)
  const plain =
    text(profile.bio) ??
    text(bio?.text) ??
    text(bio?.plaintext) ??
    text(page?.bio) ??
    text(asRecord(page?.bio)?.text) ??
    text(profile.description)
  if (plain) return htmlToText(plain)
  const html = text(bio?.html) ?? text(asRecord(page?.bio)?.html)
  return html ? htmlToText(html) : ""
}

export function readCitizenProfile(payload: unknown): CitizenProfile {
  const root = asRecord(payload)
  const data = asRecord(root?.data) ?? root ?? {}
  const profile = asRecord(data.profile) ?? data
  const orgSids: string[] = []
  collectOrg(data.organization ?? profile.organization, orgSids)
  for (const group of [
    data.affiliation,
    data.affiliations,
    profile.affiliation,
    profile.affiliations,
    data.organizations,
    profile.organizations,
  ]) {
    if (!Array.isArray(group)) continue
    for (const row of group) collectOrg(row, orgSids)
  }
  return { bio: profileBio(profile), orgSids: unique(orgSids) }
}

function elementInner(html: string, className: string): string {
  const open = new RegExp(`<div class="${className}"[^>]*>`, "i")
  const found = open.exec(html)
  if (!found) return ""
  const start = found.index + found[0].length
  const tags = /<\/?div\b[^>]*>/gi
  tags.lastIndex = start
  let depth = 1
  let match: RegExpExecArray | null
  while ((match = tags.exec(html))) {
    depth += match[0].startsWith("</") ? -1 : 1
    if (depth === 0) return html.slice(start, match.index)
  }
  return ""
}

export function readCitizenPage(html: string): CitizenProfile {
  const value = elementInner(elementInner(html, "entry bio"), "value")
  const orgSids = [...html.matchAll(/\/orgs\/([A-Za-z0-9][A-Za-z0-9_-]{1,40})/g)].map((match) => match[1])
  return { bio: htmlToText(value), orgSids: unique(orgSids) }
}

export function listsOrg(sids: string[], sid: string): boolean {
  const wanted = sid.toLowerCase()
  return sids.some((item) => item.toLowerCase() === wanted)
}
