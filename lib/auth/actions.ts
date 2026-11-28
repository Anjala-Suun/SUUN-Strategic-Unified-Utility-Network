"use server"

import "server-only"

import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { CitizenNotFoundError, getCitizen, getCitizenPage } from "@/lib/api/starcitizen"
import { MissingApiKeyError } from "@/lib/api/http"
import { bioHasCode, handleIsValid, listsOrg, makeVerifyCode, normalizeHandle, type CitizenProfile } from "@/lib/auth/rsi"
import { rateLimit } from "@/lib/security/rate-limit"
import { createAdminClient } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"
import { getSupabaseEnv } from "@/lib/supabase/env"
import { ORG_SID } from "@/lib/org"

function siteOrigin(headerStore: Headers): string {
  const origin = headerStore.get("origin")
  if (origin) return origin
  const host = headerStore.get("x-forwarded-host") ?? headerStore.get("host")
  const proto = headerStore.get("x-forwarded-proto") ?? "http"
  if (host) return `${proto}://${host}`
  return "http://localhost:3847"
}

export async function signInWithDiscord() {
  if (!getSupabaseEnv()) {
    redirect("/sign-in?status=config")
  }
  const headerStore = await headers()
  const origin = siteOrigin(headerStore)
  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "discord",
    options: {
      redirectTo: `${origin}/auth/callback`,
      scopes: "identify",
      skipBrowserRedirect: true,
    },
  })
  if (error || !data.url) {
    const code = error && "code" in error && typeof error.code === "string" ? error.code : "unknown"
    console.error("Discord sign-in failed", code)
    redirect("/sign-in?status=discord")
  }
  redirect(data.url)
}

export async function signOut() {
  if (getSupabaseEnv()) {
    const supabase = await createClient()
    await supabase.auth.signOut()
  }
  redirect("/")
}

async function loadCitizenForVerify(handle: string, code: string): Promise<CitizenProfile> {
  let cached: CitizenProfile | null = null
  let missingKey = false
  try {
    cached = await getCitizen(handle)
  } catch (error) {
    if (error instanceof MissingApiKeyError) missingKey = true
    else if (!(error instanceof CitizenNotFoundError)) console.error("RSI verify lookup failed")
  }

  if (cached && bioHasCode(cached.bio, code)) return cached

  try {
    const live = await getCitizenPage(handle)
    return {
      bio: live.bio,
      orgSids: live.orgSids.length > 0 ? live.orgSids : (cached?.orgSids ?? []),
    }
  } catch (error) {
    if (error instanceof CitizenNotFoundError) redirect("/account?status=missing")
    if (cached) return cached
    if (missingKey) redirect("/account?status=sc-key")
    console.error("RSI verify lookup failed")
    redirect("/account?status=lookup")
  }
}

async function requireUser() {
  const supabase = await createClient()
  const { data } = await supabase.auth.getUser()
  if (!data.user) redirect("/sign-in?status=session")
  return { supabase, user: data.user }
}

export async function beginRsiLink(formData: FormData) {
  const { supabase, user } = await requireUser()
  const limited = rateLimit(`rsi-link:${user.id}`, 5, 10 * 60 * 1000)
  if (!limited.ok) redirect("/account?status=rate")
  const handle = normalizeHandle(String(formData.get("handle") ?? ""))
  if (!handleIsValid(handle)) redirect("/account?status=handle")
  const code = makeVerifyCode()
  const { data, error } = await supabase
    .from("profiles")
    .update({ rsi_handle: handle, rsi_verify_code: code })
    .eq("id", user.id)
    .select("id")
  if (error || !data?.length) redirect("/account?status=profile")
  redirect("/account?status=code")
}

export async function verifyRsiLink() {
  const { supabase, user } = await requireUser()
  const limited = rateLimit(`rsi-verify:${user.id}`, 5, 10 * 60 * 1000)
  if (!limited.ok) redirect("/account?status=rate")

  const { data: profile } = await supabase
    .from("profiles")
    .select("rsi_handle, rsi_verify_code")
    .eq("id", user.id)
    .maybeSingle()
  const handle = typeof profile?.rsi_handle === "string" ? profile.rsi_handle : ""
  const code = typeof profile?.rsi_verify_code === "string" ? profile.rsi_verify_code : ""
  if (!handleIsValid(handle) || !code) redirect("/account?status=code-missing")

  const citizen = await loadCitizenForVerify(handle, code)
  if (!bioHasCode(citizen.bio, code)) redirect("/account?status=bio")

  const admin = createAdminClient()
  if (!admin) redirect("/account?status=storage")
  const { error } = await admin.rpc("confirm_rsi_verification", {
    p_user_id: user.id,
    p_handle: handle,
  })
  if (error) {
    console.error("RSI verification record failed")
    redirect("/account?status=storage")
  }

  const member = listsOrg(citizen.orgSids, ORG_SID)
  redirect(`/account?status=verified&org=${member ? "1" : "0"}`)
}
