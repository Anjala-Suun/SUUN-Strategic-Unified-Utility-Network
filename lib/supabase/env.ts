export function isSupabaseSecretKey(key: string): boolean {
  if (key.startsWith("sb_secret_")) return true
  const segment = key.split(".")[1]
  if (!segment) return false
  try {
    const base64 = segment.replace(/-/g, "+").replace(/_/g, "/")
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4)
    return atob(padded).includes('"service_role"')
  } catch {
    return false
  }
}

export function getSupabaseEnv(): { url: string; key: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  if (!url || !key) return null
  if (isSupabaseSecretKey(key)) {
    throw new Error("Supabase secret keys cannot be used in NEXT_PUBLIC_SUPABASE_ANON_KEY.")
  }
  return { url, key }
}
