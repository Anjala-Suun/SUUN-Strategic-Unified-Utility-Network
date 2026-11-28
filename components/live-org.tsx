import { connection } from "next/server"
import { errorText, MissingApiKeyError } from "@/lib/api/http"
import { namesMatch, type OrgProfile } from "@/lib/api/parse"
import { getOrganization } from "@/lib/api/starcitizen"
import { ORG_NAME, ORG_RSI_URL, ORG_SID } from "@/lib/org"

function Notice({ title, children }: { title: string; children: string }) {
  return (
    <div className="panel notice" aria-live="polite">
      <h2>{title}</h2>
      <p>{children}</p>
    </div>
  )
}

function OrgStats({ org }: { org: OrgProfile }) {
  const showListing = org.registeredName && !namesMatch(org.registeredName, ORG_NAME)
  return (
    <div className="stat-grid">
      <article className="panel">
        {org.logoUrl ? (
          // The RSI logo host is not fixed, so this stays a plain image.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={org.logoUrl} alt="" width={56} height={56} className="org-logo" />
        ) : null}
        <p className="eyebrow">Members</p>
        <p className="stat-value">{org.memberCount ?? "—"}</p>
        <p className="muted">Listed on the RSI roster for {ORG_SID}.</p>
      </article>
      <article className="panel">
        <p className="eyebrow">Headline</p>
        <p className="lede">{org.headline ?? "The RSI profile did not include a headline."}</p>
        {showListing ? <p className="muted">RSI listing: {org.registeredName}</p> : null}
        {org.updatedAt ? (
          <p className="muted">Source updated {new Date(org.updatedAt).toLocaleString()}</p>
        ) : null}
      </article>
    </div>
  )
}

export async function LiveOrg() {
  await connection()
  let org: OrgProfile | null = null
  let failure: "missing" | "error" | null = null
  let message = ""
  try {
    org = await getOrganization()
  } catch (error) {
    failure = error instanceof MissingApiKeyError ? "missing" : "error"
    message = errorText(error)
  }

  if (failure === "missing" || !org) {
    if (failure === "error") {
      return (
        <Notice title="The organization lookup did not complete">
          {`${message} The rest of the page still uses the local mark.`}
        </Notice>
      )
    }
    return (
      <Notice title="Live RSI stats are waiting on a key">
        {`Add SC_API_KEY on the server to load the member count and headline for ${ORG_NAME}. The public profile stays at ${ORG_RSI_URL}.`}
      </Notice>
    )
  }

  return <OrgStats org={org} />
}

export function LiveOrgFallback() {
  return (
    <div className="stat-grid" aria-hidden="true">
      <div className="skeleton skeleton-stat" />
      <div className="skeleton skeleton-stat" />
    </div>
  )
}
