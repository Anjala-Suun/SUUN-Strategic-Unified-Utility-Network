import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { getSupabaseEnv } from "@/lib/supabase/env"

export async function AccountLink() {
  if (!getSupabaseEnv()) {
    return (
      <Link className="cta" href="/sign-in">
        Sign in
      </Link>
    )
  }

  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const email = typeof data?.claims.email === "string" ? data.claims.email : null

  return (
    <Link className="cta" href={email ? "/account" : "/sign-in"}>
      {email ? "Account" : "Sign in"}
    </Link>
  )
}
