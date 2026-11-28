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
      <img src={member.avatarUrl} alt="" width={48} height={48} className="avatar" />
    )
  }
  return <span className="avatar-fallback">{initials(member.display)}</span>
}

function MemberRow({ member }: { member: OrgMember }) {
  const profile = `https://robertsspaceindustries.com/citizens/${encodeURIComponent(member.handle)}`
  return (
    <li>
      <Avatar member={member} />
      <div className="member-copy">
        <a className="member-name" href={profile}>
          {member.display}
        </a>
        <p className="member-handle">{member.handle}</p>
      </div>
      <p className="member-rank">{member.rank}</p>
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
      <p className="panel muted">
        {failure === "missing"
          ? `Add SC_API_KEY to load the ${ORG_NAME} roster. Handle, display name, rank, and avatar come from the unofficial Star Citizen API.`
          : message}
      </p>
    )
  }

  if (roster.members.length === 0) {
    return <p className="panel muted">The roster response did not include any members.</p>
  }

  return (
    <div>
      <p className="roster-meta">
        {roster.total ?? roster.members.length} on the RSI roster
        {roster.truncated ? ". Showing the first pages only." : "."}
      </p>
      <ul className="roster-list">
        {roster.members.map((member) => (
          <MemberRow key={member.handle} member={member} />
        ))}
      </ul>
    </div>
  )
}

export function RosterFallback() {
  return (
    <div className="skeleton-stack" aria-hidden="true">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="skeleton" />
      ))}
    </div>
  )
}
