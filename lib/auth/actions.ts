"use server"

import "server-only"

import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getSupabaseEnv } from "@/lib/supabase/env"

function siteOrigin(headerStore: Headers): string {
  const origin = headerStore.get("origin")
  if (origin) return origin
  const host = headerStore.get("x-forwarded-host") ?? headerStore.get("host")
  const proto = headerStore.get("x-forwarded-proto") ?? "http"
  if (host) return `${proto}://${host}`
  return "http://localhost:3847"
}

function emailLooksValid(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export async function sendMagicLink(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim()
  if (!emailLooksValid(email)) {
    redirect("/sign-in?error=Enter%20a%20valid%20email%20address.")
  }
  if (!getSupabaseEnv()) {
    redirect(
      "/sign-in?error=Sign-in%20is%20not%20configured%20yet.%20Add%20the%20Supabase%20URL%20and%20anon%20key.",
    )
  }

  const headerStore = await headers()
  const origin = siteOrigin(headerStore)
  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${origin}/auth/callback`,
      shouldCreateUser: true,
    },
  })

  if (error) {
    const code = "code" in error && typeof error.code === "string" ? error.code : "unknown"
    console.error("Magic link request failed", code)
    redirect("/sign-in?error=The%20sign-in%20email%20could%20not%20be%20sent.%20Try%20again%20in%20a%20minute.")
  }

  redirect("/sign-in?sent=1")
}

export async function signOut() {
  if (getSupabaseEnv()) {
    const supabase = await createClient()
    await supabase.auth.signOut()
  }
  redirect("/")
}
