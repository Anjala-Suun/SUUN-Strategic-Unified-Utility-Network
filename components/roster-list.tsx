import { connection } from "next/server"
import { errorText, MissingApiKeyError } from "@/lib/api/http"
import type { OrgMember } from "@/lib/api/parse"
import { getRoster } from "@/lib/api/starcitizen"
import { ORG_NAME } from "@/lib/org"

function initials(name: string) {
  const parts = name
    .split(/\s+/)
    .map((part) => part.replace(/[^\p{L}\p{N}]/gu, ""))
    .filter(Boolean)
  const letters = parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "")
  return letters.join("") || "?"
}

function Avatar({ member }: { member: OrgMember }) {
  if (member.avatarUrl) {
    return (
      // Avatars come from whatever host RSI stored, so they stay on a plain img.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={member.avatarUrl}
        alt=""
        width={48}
        height={48}
        className="size-12 rounded-full bg-muted object-cover"
      />
    )
  }
  return (
    <span className="inline-flex size-12 items-center justify-center rounded-full bg-muted font-heading text-sm font-semibold">
      {initials(member.display)}
    </span>
  )
}

function MemberRow({ member }: { member: OrgMember }) {
  const profile = `https://robertsspaceindustries.com/citizens/${encodeURIComponent(member.handle)}`
  return (
    <li className="flex items-center gap-3 border-b border-border px-4 py-3 last:border-b-0">
      <Avatar member={member} />
      <div className="min-w-0 flex-1">
        <a className="block truncate font-medium hover:underline" href={profile}>
          {member.display}
        </a>
        <p className="truncate text-sm text-muted-foreground">{member.handle}</p>
      </div>
      <p className="shrink-0 text-sm text-muted-foreground">{member.rank}</p>
    </li>
  )
}

export async function RosterList() {
  await connection()
  let roster: Awaited<ReturnType<typeof getRoster>> | null = null
  let failure: "missing" | "error" | null = null
  let message = ""
  try {
    roster = await getRoster()
  } catch (error) {
    failure = error instanceof MissingApiKeyError ? "missing" : "error"
    message = errorText(error)
  }

  if (!roster) {
    return (
      <p className="rounded-2xl border border-border bg-card px-4 py-6 text-sm leading-6 text-muted-foreground">
        {failure === "missing"
          ? `Add SC_API_KEY to load the ${ORG_NAME} roster. Handle, display name, rank, and avatar come from the unofficial Star Citizen API.`
          : message}
      </p>
    )
  }

  if (roster.members.length === 0) {
    return (
      <p className="rounded-2xl border border-border bg-card px-4 py-6 text-sm text-muted-foreground">
        The roster response did not include any members.
      </p>
    )
  }

  return (
    <div>
      <p className="mb-3 text-sm text-muted-foreground">
        {roster.total ?? roster.members.length} on the RSI roster
        {roster.truncated ? ". Showing the first pages only." : "."}
      </p>
      <ul className="overflow-hidden rounded-2xl border border-border bg-card">
        {roster.members.map((member) => (
          <MemberRow key={member.handle} member={member} />
        ))}
      </ul>
    </div>
  )
}

export function RosterFallback() {
  return (
    <div className="space-y-2" aria-hidden="true">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="h-16 animate-pulse rounded-2xl bg-card" />
      ))}
    </div>
  )
}
