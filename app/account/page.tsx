import type { Metadata } from "next"
import Link from "next/link"
import { connection } from "next/server"
import { Suspense } from "react"
import { PageIntro } from "@/components/page-intro"
import { signOut } from "@/lib/auth/actions"
import { createClient } from "@/lib/supabase/server"
import { getSupabaseEnv } from "@/lib/supabase/env"
import { ORG_NAME } from "@/lib/org"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Account",
  description: `Signed-in session for ${ORG_NAME}.`,
}

async function AccountPanel() {
  await connection()
  if (!getSupabaseEnv()) {
    return (
      <p className="max-w-md text-sm leading-6 text-muted-foreground">
        Supabase is not configured, so there is no session to show.
      </p>
    )
  }

  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const email = typeof data?.claims.email === "string" ? data.claims.email : null

  if (!email) {
    return (
      <p className="text-sm leading-6 text-muted-foreground">
        No session yet.{" "}
        <Link className="text-foreground underline-offset-4 hover:underline" href="/sign-in">
          Request a magic link
        </Link>
        .
      </p>
    )
  }

  return (
    <div className="max-w-md space-y-4 rounded-2xl border border-border bg-card p-5">
      <p className="text-sm text-muted-foreground">Signed in as</p>
      <p className="text-base font-medium break-all">{email}</p>
      <p className="text-sm leading-6 text-muted-foreground">
        Profile fields, operation sign-ups, and the ledger are not built yet.
      </p>
      <form action={signOut}>
        <Button type="submit" variant="outline" className="h-11 px-4">
          Sign out
        </Button>
      </form>
    </div>
  )
}

export default function AccountPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <PageIntro eyebrow="Members" title="Account">
        <p>This confirms the magic-link session. It is not a member profile yet.</p>
      </PageIntro>
      <Suspense fallback={<p className="text-sm text-muted-foreground">Checking the session…</p>}>
        <AccountPanel />
      </Suspense>
    </div>
  )
}
