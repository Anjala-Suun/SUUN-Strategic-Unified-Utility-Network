"use server"

import { revalidatePath } from "next/cache"
import { getSupabaseEnv } from "@/lib/supabase/env"
import { createClient } from "@/lib/supabase/server"

async function getAuthedClient() {
  if (!getSupabaseEnv()) return null
  return createClient()
}

export type MiningActionState = {
  error?: string
  ok?: string
}

function cleanText(value: FormDataEntryValue | null, max = 120): string {
  return String(value ?? "").trim().slice(0, max)
}

function cleanNumber(value: FormDataEntryValue | null, fallback = 0): number {
  const num = Number(value)
  return Number.isFinite(num) && num >= 0 ? num : fallback
}

export async function addMiningLog(
  _prev: MiningActionState,
  formData: FormData,
): Promise<MiningActionState> {
  const supabase = await getAuthedClient()
  if (!supabase) return { error: "Supabase is not configured on this server." }

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "Sign in with Discord to save mining logs." }

  const ship = cleanText(formData.get("ship"), 60) || "Prospector"
  const system = cleanText(formData.get("system"), 40) || "Stanton"
  const location = cleanText(formData.get("location"), 80)
  const ore = cleanText(formData.get("ore"), 60)
  const scu = cleanNumber(formData.get("scu"), -1)
  const estimatedAuec = Math.round(cleanNumber(formData.get("estimated_auec"), 0))
  const notes = cleanText(formData.get("notes"), 240) || null

  if (!location || !ore || scu < 0) {
    return { error: "Location, ore, and a valid SCU amount are required." }
  }

  const { error } = await supabase.from("mining_logs").insert({
    user_id: user.id,
    ship,
    system,
    location,
    ore,
    scu,
    estimated_auec: estimatedAuec,
    notes,
  })

  if (error) return { error: "Could not save mining log. Make sure the mining_logs table migration is applied." }

  revalidatePath("/mining")
  return { ok: "Run logged." }
}

export async function deleteMiningLog(formData: FormData): Promise<void> {
  const id = cleanText(formData.get("id"), 64)
  if (!id) return
  const supabase = await getAuthedClient()
  if (!supabase) return
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return

  await supabase.from("mining_logs").delete().eq("id", id).eq("user_id", user.id)
  revalidatePath("/mining")
}

export async function addRefineryJob(
  _prev: MiningActionState,
  formData: FormData,
): Promise<MiningActionState> {
  const supabase = await getAuthedClient()
  if (!supabase) return { error: "Supabase is not configured on this server." }

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "Sign in with Discord to save refinery jobs." }

  const station = cleanText(formData.get("station"), 60)
  const method = cleanText(formData.get("method"), 60) || "Dinyx Solventation"
  const ore = cleanText(formData.get("ore"), 60)
  const outputScu = cleanNumber(formData.get("output_scu"), -1)
  const costAuec = Math.round(cleanNumber(formData.get("cost_auec"), 0))
  const hours = cleanNumber(formData.get("hours"), 0)
  const minutes = cleanNumber(formData.get("minutes"), 0)
  const durationMinutes = Math.round(hours * 60 + minutes)
  const notes = cleanText(formData.get("notes"), 240) || null

  if (!station || !ore || outputScu < 0 || durationMinutes <= 0) {
    return { error: "Station, ore, output SCU, and a duration above 0 minutes are required." }
  }

  const startedAt = new Date()
  const completesAt = new Date(startedAt.getTime() + durationMinutes * 60 * 1000)

  const { error } = await supabase.from("refinery_jobs").insert({
    user_id: user.id,
    station,
    method,
    ore,
    output_scu: outputScu,
    cost_auec: costAuec,
    duration_minutes: durationMinutes,
    started_at: startedAt.toISOString(),
    completes_at: completesAt.toISOString(),
    status: "active",
    notes,
  })

  if (error) return { error: "Could not start refinery timer. Make sure the refinery_jobs table migration is applied." }

  revalidatePath("/mining")
  return { ok: "Refinery timer started." }
}

export async function markRefineryCollected(formData: FormData): Promise<void> {
  const id = cleanText(formData.get("id"), 64)
  if (!id) return
  const supabase = await getAuthedClient()
  if (!supabase) return
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return

  await supabase
    .from("refinery_jobs")
    .update({ status: "collected" })
    .eq("id", id)
    .eq("user_id", user.id)
  revalidatePath("/mining")
}

export async function deleteRefineryJob(formData: FormData): Promise<void> {
  const id = cleanText(formData.get("id"), 64)
  if (!id) return
  const supabase = await getAuthedClient()
  if (!supabase) return
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return

  await supabase.from("refinery_jobs").delete().eq("id", id).eq("user_id", user.id)
  revalidatePath("/mining")
}
