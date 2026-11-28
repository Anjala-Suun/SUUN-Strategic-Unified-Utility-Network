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
  const signedIn = typeof data?.claims.sub === "string"

  return (
    <Link className="cta" href={signedIn ? "/account" : "/sign-in"}>
      {signedIn ? "Account" : "Sign in"}
    </Link>
  )
}
