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
      <p className="panel muted">Supabase is not configured, so there is no session to show.</p>
    )
  }

  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const email = typeof data?.claims.email === "string" ? data.claims.email : null

  if (!email) {
    return (
      <p className="lede">
        No session yet. <Link href="/sign-in">Request a magic link</Link>.
      </p>
    )
  }

  return (
    <div className="panel form-narrow">
      <p className="eyebrow">Signed in as</p>
      <p className="email">{email}</p>
      <p className="muted">Profile fields, operation sign-ups, and the ledger are not built yet.</p>
      <form action={signOut}>
        <Button type="submit" variant="outline">
          Sign out
        </Button>
      </form>
    </div>
  )
}

export default function AccountPage() {
  return (
    <div className="page-shell">
      <PageIntro eyebrow="Members" title="Account">
        <p>This confirms the magic-link session. It is not a member profile yet.</p>
      </PageIntro>
      <Suspense fallback={<p className="muted">Checking the session…</p>}>
        <AccountPanel />
      </Suspense>
    </div>
  )
}
