import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { PageIntro } from "@/components/page-intro"
import {
  MiningTracker,
  type MiningLogRow,
  type RefineryJobRow,
} from "@/components/mining/mining-tracker"
import { ORG_NAME } from "@/lib/org"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = {
  title: "Mining Tracker",
  description: `Personal Mining Tracker for ${ORG_NAME}.`,
}

function keyReady(name: string): boolean {
  return Boolean(process.env[name]?.trim())
}

async function MiningTrackerContent() {
  const feeds = [
    { name: "Supabase DB", ready: keyReady("NEXT_PUBLIC_SUPABASE_URL") && keyReady("NEXT_PUBLIC_SUPABASE_ANON_KEY") },
    { name: "UEX API", ready: keyReady("UEX_API_TOKEN") },
    { name: "STARVEIN API", ready: keyReady("STARVEIN_API_KEY") },
    { name: "Motherlode API", ready: keyReady("MOTHERLODE_API_KEY") },
  ]

  const supabaseReady =
    keyReady("NEXT_PUBLIC_SUPABASE_URL") && keyReady("NEXT_PUBLIC_SUPABASE_ANON_KEY")
  const supabase = supabaseReady ? await createClient() : null
  const user = supabase ? (await supabase.auth.getUser()).data.user : null

  let logs: MiningLogRow[] = []
  let jobs: RefineryJobRow[] = []
  let migrationNote: string | null = null

  if (supabase && user) {
    const [logsRes, jobsRes] = await Promise.all([
      supabase
        .from("mining_logs")
        .select("id, ship, system, location, ore, scu, estimated_auec, notes, logged_at")
        .eq("user_id", user.id)
        .order("logged_at", { ascending: false })
        .limit(50),
      supabase
        .from("refinery_jobs")
        .select("id, station, method, ore, output_scu, cost_auec, duration_minutes, started_at, completes_at, status, notes")
        .eq("user_id", user.id)
        .order("completes_at", { ascending: true })
        .limit(30),
    ])

    if (logsRes.error || jobsRes.error) {
      migrationNote =
        "Personal Mining Tracker tables are not yet applied in Supabase. Run supabase/migrations/20261128093000_mining_tracker.sql in the Supabase SQL editor to enable saving."
    } else {
      logs = (logsRes.data ?? []) as MiningLogRow[]
      jobs = (jobsRes.data ?? []) as RefineryJobRow[]
    }
  }

  return (
    <>
      <section className="ship-section" style={{ marginTop: 0, marginBottom: "1rem" }}>
        <h2 className="section-rule">Data keys &amp; tools</h2>
        <div className="chips" style={{ marginBottom: "0.6rem" }}>
          {feeds.map((feed) => (
            <span key={feed.name} className={feed.ready ? "chip chip-hot" : "chip"}>
              {feed.name}: {feed.ready ? "Connected" : "Key not set"}
            </span>
          ))}
        </div>
        <div className="ship-actions">
          <Link className="btn btn-primary" href="/ships/prospector/calculator">
            Prospector calculator
          </Link>
          <Link className="btn btn-ghost" href="/ships/prospector">
            Prospector ore guide
          </Link>
          <Link className="btn btn-ghost" href="/ships/arrastra">
            Arrastra ore guide
          </Link>
        </div>
      </section>

      {migrationNote ? <p className="alert alert-error">{migrationNote}</p> : null}

      {user ? (
        <MiningTracker logs={logs} jobs={jobs} />
      ) : (
        <section className="panel">
          <p className="eyebrow">Private log</p>
          <h2>Sign in to track your runs</h2>
          <p className="muted">
            Your mining journal and refinery job timers are stored privately per account with Supabase Row
            Level Security. Sign in with Discord to start logging.
          </p>
          <p className="ship-actions" style={{ marginTop: "0.75rem", marginBottom: 0 }}>
            <Link className="btn btn-primary" href="/sign-in">
              Sign in with Discord
            </Link>
          </p>
        </section>
      )}
    </>
  )
}

export default function MiningPage() {
  return (
    <div className="page-shell">
      <PageIntro eyebrow="Personal" title="Mining Tracker">
        <p>
          Private log for mining runs, SCU haul totals, and refinery job timers. Separate from shared org
          operations, backed by your server-side UEX, STARVEIN, Motherlode, and Supabase keys.
        </p>
      </PageIntro>
      <Suspense fallback={<p className="muted">Loading Mining Tracker…</p>}>
        <MiningTrackerContent />
      </Suspense>
    </div>
  )
}
