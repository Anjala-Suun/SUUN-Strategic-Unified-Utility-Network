import "server-only"

import { createClient } from "@supabase/supabase-js"
import { isSupabaseSecretKey } from "@/lib/supabase/env"

export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  if (!url || !key || !isSupabaseSecretKey(key)) return null
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
