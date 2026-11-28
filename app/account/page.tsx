import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { connection } from "next/server"
import { Suspense } from "react"
import { PageIntro } from "@/components/page-intro"
import { beginRsiLink, signOut, verifyRsiLink } from "@/lib/auth/actions"
import { createClient } from "@/lib/supabase/server"
import { getSupabaseEnv } from "@/lib/supabase/env"
import { ORG_NAME, ORG_SID } from "@/lib/org"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export const metadata: Metadata = {
  title: "Account",
  description: `Discord session and RSI handle for ${ORG_NAME}.`,
}

const STATUS: Record<string, string> = {
  handle: "Enter an RSI handle made of letters, numbers, underscores, or hyphens.",
  rate: "Too many link attempts. Wait a few minutes and try again.",
  profile: "The profile row is not ready yet. Apply the profiles migration, then sign in again.",
  "code-missing": "Generate a code before verifying.",
  "sc-key": "The Star Citizen API key is not set on the server, so the bio could not be checked.",
  lookup: "The RSI profile could not be loaded. Try again in a minute.",
  missing: "That RSI handle was not found.",
  bio: "The RSI bio does not contain the code yet.",
  storage: "The check succeeded, but the server could not record it. Set the server-only service role key.",
  verified: "The RSI handle is verified.",
}

function discordAvatar(url: string | null): string | null {
  if (!url) return null
  try {
    return new URL(url).hostname === "cdn.discordapp.com" ? url : null
  } catch {
    return null
  }
}

async function AccountPanel({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; org?: string }>
}) {
  await connection()
  const params = await searchParams
  const status = params.status ? STATUS[params.status] : null
  if (!getSupabaseEnv()) {
    return <p className="panel muted">Supabase is not configured, so there is no session to show.</p>
  }

  const supabase = await createClient()
  const { data } = await supabase.auth.getUser()
  const user = data.user
  if (!user) {
    return (
      <p className="lede">
        No session yet. <Link href="/sign-in">Sign in with Discord</Link>.
      </p>
    )
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("discord_username, avatar_url, rsi_handle, rsi_verified, rsi_verify_code")
    .eq("id", user.id)
    .maybeSingle()

  const username = profile?.discord_username || user.user_metadata?.preferred_username || user.user_metadata?.name || "Discord member"
  const avatar = discordAvatar(profile?.avatar_url ?? user.user_metadata?.avatar_url ?? null)
  const orgNote =
    params.status === "verified"
      ? params.org === "1"
        ? `This handle is in RSI org ${ORG_SID}.`
        : `This handle is verified, and it is not in RSI org ${ORG_SID}.`
      : null

  return (
    <div className="stack">
      <section className="panel form-narrow">
        <p className="eyebrow">Discord</p>
        <div className="account-id">
          {avatar ? (
            <Image src={avatar} alt="" width={64} height={64} className="account-avatar" />
          ) : null}
          <p className="email">{username}</p>
        </div>
        <form action={signOut}>
          <Button type="submit" variant="outline">
            Sign out
          </Button>
        </form>
      </section>

      <section className="panel form-narrow">
        <h2>Link RSI account</h2>
        {status ? (
          <p className={params.status === "verified" || params.status === "code" ? "alert" : "alert alert-error"} role="status">
            {status}
          </p>
        ) : null}
        {orgNote ? <p>{orgNote}</p> : null}
        {profile?.rsi_verified && profile.rsi_handle ? (
          <p>
            Verified handle <strong>{profile.rsi_handle}</strong>.
          </p>
        ) : null}
        {!profile ? (
          <p className="muted">The profile table is not available yet. Apply the profiles migration, then sign in again.</p>
        ) : (
          <>
            <form action={beginRsiLink} className="form-narrow">
              <label className="field-label" htmlFor="rsi-handle">
                RSI handle
              </label>
              <Input id="rsi-handle" name="handle" defaultValue={profile.rsi_handle ?? ""} autoComplete="off" required />
              <Button type="submit">Link RSI account</Button>
            </form>
            {profile.rsi_verify_code ? (
              <div>
                <p>Paste this code into the RSI profile bio, save the profile, then verify.</p>
                <p className="verify-code">{profile.rsi_verify_code}</p>
                <form action={verifyRsiLink}>
                  <Button type="submit">Verify</Button>
                </form>
              </div>
            ) : null}
          </>
        )}
      </section>
    </div>
  )
}

export default function AccountPage({ searchParams }: PageProps<"/account">) {
  return (
    <div className="page-shell">
      <PageIntro eyebrow="Members" title="Account">
        <p>Discord is the sign-in. The RSI handle is checked against the public profile bio.</p>
      </PageIntro>
      <Suspense fallback={<p className="muted">Checking the session…</p>}>
        <AccountPanel searchParams={searchParams} />
      </Suspense>
    </div>
  )
}
