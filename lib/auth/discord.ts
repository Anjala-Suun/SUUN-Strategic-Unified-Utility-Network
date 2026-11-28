import "server-only"

import type { User } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/server"

export function discordProfile(user: User) {
  const meta = user.user_metadata ?? {}
  const identity = user.identities?.find((item) => item.provider === "discord")
  const data = (identity?.identity_data ?? {}) as Record<string, unknown>
  const pick = (...values: unknown[]) => {
    for (const value of values) {
      if (typeof value === "string" && value.trim()) return value.trim()
    }
    return null
  }
  return {
    discord_id: pick(data.sub, data.provider_id, meta.provider_id, meta.sub),
    discord_username: pick(
      data.preferred_username,
      data.name,
      data.full_name,
      meta.preferred_username,
      meta.name,
      meta.full_name,
      meta.user_name,
    ),
    avatar_url: pick(data.avatar_url, data.picture, meta.avatar_url, meta.picture),
  }
}

export async function syncDiscordProfile(user: User) {
  const profile = discordProfile(user)
  const supabase = await createClient()
  await supabase
    .from("profiles")
    .update({
      discord_id: profile.discord_id,
      discord_username: profile.discord_username,
      avatar_url: profile.avatar_url,
    })
    .eq("id", user.id)
}
