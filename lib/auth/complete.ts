import "server-only"

import { NextResponse } from "next/server"
import { syncDiscordProfile } from "@/lib/auth/discord"
import { createClient } from "@/lib/supabase/server"
import { getSupabaseEnv } from "@/lib/supabase/env"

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
    failure.searchParams.set("status", "config")
    return NextResponse.redirect(failure)
  }

  const code = url.searchParams.get("code")
  if (!code) {
    failure.searchParams.set("status", "callback")
    return NextResponse.redirect(failure)
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.exchangeCodeForSession(code)
  if (error) {
    failure.searchParams.set("status", "callback")
    return NextResponse.redirect(failure)
  }

  const { data } = await supabase.auth.getUser()
  if (data.user) await syncDiscordProfile(data.user).catch(() => undefined)
  return NextResponse.redirect(new URL(next, url.origin))
}
