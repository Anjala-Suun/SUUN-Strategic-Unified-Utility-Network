import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { getSupabaseEnv } from "@/lib/supabase/env"

export async function AccountLink() {
  if (!getSupabaseEnv()) {
    return (
      <Link href="/sign-in" className="inline-flex h-10 items-center rounded-lg px-3 text-sm font-medium text-primary">
        Sign in
      </Link>
    )
  }

  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const email = typeof data?.claims.email === "string" ? data.claims.email : null

  return (
    <Link
      href={email ? "/account" : "/sign-in"}
      className="inline-flex h-10 max-w-40 items-center truncate rounded-lg px-3 text-sm font-medium text-primary"
    >
      {email ? "Account" : "Sign in"}
    </Link>
  )
}
