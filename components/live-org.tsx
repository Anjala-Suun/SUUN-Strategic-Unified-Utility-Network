import { connection } from "next/server"
import { errorText, MissingApiKeyError } from "@/lib/api/http"
import { namesMatch, type OrgProfile } from "@/lib/api/parse"
import { getOrganization } from "@/lib/api/starcitizen"
import { ORG_NAME, ORG_RSI_URL, ORG_SID } from "@/lib/org"

function Notice({ title, children }: { title: string; children: string }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5" aria-live="polite">
      <h2 className="font-heading text-lg font-semibold">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{children}</p>
    </section>
  )
}

function OrgStats({ org }: { org: OrgProfile }) {
  const showListing = org.registeredName && !namesMatch(org.registeredName, ORG_NAME)
  return (
    <section className="grid gap-3 sm:grid-cols-3" aria-label="Live organization">
      <article className="rounded-2xl border border-border bg-card p-5 sm:col-span-1">
        {org.logoUrl ? (
          // The RSI logo host is not fixed, so this stays a plain image.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={org.logoUrl}
            alt=""
            width={56}
            height={56}
            className="mb-3 size-14 rounded-full bg-muted object-cover"
          />
        ) : null}
        <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">Members</p>
        <p className="mt-2 font-heading text-4xl font-semibold tabular-nums">
          {org.memberCount ?? "—"}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">Listed on the RSI roster for {ORG_SID}.</p>
      </article>
      <article className="rounded-2xl border border-border bg-card p-5 sm:col-span-2">
        <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">Headline</p>
        <p className="mt-2 text-base leading-7">
          {org.headline ?? "The RSI profile did not include a headline."}
        </p>
        {showListing ? (
          <p className="mt-3 text-sm text-muted-foreground">RSI listing: {org.registeredName}</p>
        ) : null}
        {org.updatedAt ? (
          <p className="mt-3 text-xs text-muted-foreground">
            Source updated {new Date(org.updatedAt).toLocaleString()}
          </p>
        ) : null}
      </article>
    </section>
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
          {`${message} The rest of the page still uses the local placeholder mark.`}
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
    <div className="grid gap-3 sm:grid-cols-3" aria-hidden="true">
      <div className="h-32 animate-pulse rounded-2xl bg-card" />
      <div className="h-32 animate-pulse rounded-2xl bg-card sm:col-span-2" />
    </div>
  )
}
