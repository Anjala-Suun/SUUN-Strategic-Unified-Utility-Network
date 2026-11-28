import "server-only"

import { NextResponse } from "next/server"
import type { EmailOtpType } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/server"
import { getSupabaseEnv } from "@/lib/supabase/env"

const OTP_TYPES = new Set<EmailOtpType>([
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
])

function safePath(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return "/account"
  }
  return value
}

export async function completeAuthRedirect(request: Request) {
  const url = new URL(request.url)
  const next = safePath(url.searchParams.get("next"))
  const failure = new URL("/sign-in", url.origin)

  if (!getSupabaseEnv()) {
    failure.searchParams.set("error", "Sign-in is not configured yet.")
    return NextResponse.redirect(failure)
  }

  const supabase = await createClient()
  const code = url.searchParams.get("code")
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) return NextResponse.redirect(new URL(next, url.origin))
  }

  const tokenHash = url.searchParams.get("token_hash")
  const type = url.searchParams.get("type")
  if (tokenHash && type && OTP_TYPES.has(type as EmailOtpType)) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: type as EmailOtpType,
    })
    if (!error) return NextResponse.redirect(new URL(next, url.origin))
  }

  failure.searchParams.set("error", "That sign-in link is invalid or expired.")
  return NextResponse.redirect(failure)
}
