"use client"

import { useActionState, useEffect, useState } from "react"
import {
  addMiningLog,
  addRefineryJob,
  deleteMiningLog,
  deleteRefineryJob,
  markRefineryCollected,
  type MiningActionState,
} from "@/lib/mining/actions"

export type MiningLogRow = {
  id: string
  ship: string
  system: string
  location: string
  ore: string
  scu: number
  estimated_auec: number
  notes: string | null
  logged_at: string
}

export type RefineryJobRow = {
  id: string
  station: string
  method: string
  ore: string
  output_scu: number
  cost_auec: number
  duration_minutes: number
  started_at: string
  completes_at: string
  status: "active" | "collected"
  notes: string | null
}

const REFINERY_METHODS = [
  "Dinyx Solventation",
  "Ferron Exchange",
  "Pyrometric Chromalysis",
  "Thermonatic Deposition",
  "Electrostarolysis",
  "Cormorant",
  "XCR Reaction",
  "Gaskin Process",
  "Kazen Winnowing",
]

const SHIPS = ["Prospector", "Arrastra (concept)", "ROC", "Hand / FPS"]

function formatRemaining(completesAt: string, nowMs: number): { label: string; ready: boolean } {
  const diff = new Date(completesAt).getTime() - nowMs
  if (diff <= 0) return { label: "Ready for pickup", ready: true }
  const totalMins = Math.ceil(diff / 60000)
  const hrs = Math.floor(totalMins / 60)
  const mins = totalMins % 60
  return { label: hrs > 0 ? `${hrs}h ${mins}m left` : `${mins}m left`, ready: false }
}

export function MiningTracker({
  logs,
  jobs,
}: {
  logs: MiningLogRow[]
  jobs: RefineryJobRow[]
}) {
  const [logState, logAction, logPending] = useActionState<MiningActionState, FormData>(addMiningLog, {})
  const [jobState, jobAction, jobPending] = useActionState<MiningActionState, FormData>(addRefineryJob, {})
  const [nowMs, setNowMs] = useState(() => Date.now())

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 30000)
    return () => clearInterval(id)
  }, [])

  const totalScu = logs.reduce((sum, row) => sum + Number(row.scu || 0), 0)
  const totalAuec = logs.reduce((sum, row) => sum + Number(row.estimated_auec || 0), 0)
  const activeJobs = jobs.filter((job) => job.status === "active")
  const readyCount = activeJobs.filter((job) => new Date(job.completes_at).getTime() <= nowMs).length

  return (
    <div className="calc">
      <section className="data-tiles" aria-label="Mining summary">
        <div className="panel">
          <p className="eyebrow">Logged runs</p>
          <p className="stat-value">{logs.length}</p>
        </div>
        <div className="panel">
          <p className="eyebrow">Total SCU</p>
          <p className="stat-value">{totalScu.toFixed(1)}</p>
        </div>
        <div className="panel">
          <p className="eyebrow">Est. aUEC</p>
          <p className="stat-value">{totalAuec.toLocaleString("en-US")}</p>
        </div>
        <div className="panel">
          <p className="eyebrow">Refinery jobs</p>
          <p className="stat-value">
            {activeJobs.length}
            {readyCount > 0 ? <span className="muted"> ({readyCount} ready)</span> : null}
          </p>
        </div>
      </section>

      <div className="calc-layout">
        <section className="calc-col panel">
          <h2 className="section-rule">Log mining run</h2>
          <form action={logAction} className="calc-grid">
            <label className="ship-field">
              Ship
              <select name="ship" defaultValue="Prospector">
                {SHIPS.map((ship) => (
                  <option key={ship} value={ship}>
                    {ship}
                  </option>
                ))}
              </select>
            </label>
            <label className="ship-field">
              System
              <select name="system" defaultValue="Stanton">
                <option value="Stanton">Stanton</option>
                <option value="Pyro">Pyro</option>
              </select>
            </label>
            <label className="ship-field ship-field-wide">
              Location (moon / belt)
              <input name="location" placeholder="Lyria, Aaron Halo, Yela..." required />
            </label>
            <label className="ship-field">
              Primary ore
              <input name="ore" placeholder="Quantanium, Bexalite, Taranite..." required />
            </label>
            <label className="ship-field">
              SCU
              <input name="scu" type="number" step="0.1" min="0" defaultValue="32" required />
            </label>
            <label className="ship-field">
              Est. value (aUEC)
              <input name="estimated_auec" type="number" min="0" defaultValue="0" />
            </label>
            <label className="ship-field ship-field-wide">
              Notes (optional)
              <input name="notes" placeholder="Rock mass, resistance, refinery..." />
            </label>
            <div className="ship-field-wide">
              <button className="btn btn-primary" type="submit" disabled={logPending}>
                {logPending ? "Saving..." : "Log run"}
              </button>
            </div>
            {logState.error ? <p className="alert alert-error ship-field-wide">{logState.error}</p> : null}
            {logState.ok ? <p className="muted ship-field-wide">{logState.ok}</p> : null}
          </form>
        </section>

        <section className="calc-col panel">
          <h2 className="section-rule">Start refinery timer</h2>
          <form action={jobAction} className="calc-grid">
            <label className="ship-field ship-field-wide">
              Refinery station
              <input name="station" placeholder="ARC-L1, CRU-L1, HUR-L1, MIC-L1..." required />
            </label>
            <label className="ship-field ship-field-wide">
              Method
              <select name="method" defaultValue="Dinyx Solventation">
                {REFINERY_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </label>
            <label className="ship-field">
              Ore
              <input name="ore" placeholder="Quantanium, Gold..." required />
            </label>
            <label className="ship-field">
              Output SCU
              <input name="output_scu" type="number" step="0.1" min="0" defaultValue="24" required />
            </label>
            <label className="ship-field">
              Hours
              <input name="hours" type="number" min="0" defaultValue="12" />
            </label>
            <label className="ship-field">
              Minutes
              <input name="minutes" type="number" min="0" max="59" defaultValue="0" />
            </label>
            <label className="ship-field ship-field-wide">
              Refining cost (aUEC)
              <input name="cost_auec" type="number" min="0" defaultValue="0" />
            </label>
            <div className="ship-field-wide">
              <button className="btn btn-primary" type="submit" disabled={jobPending}>
                {jobPending ? "Starting..." : "Start timer"}
              </button>
            </div>
            {jobState.error ? <p className="alert alert-error ship-field-wide">{jobState.error}</p> : null}
            {jobState.ok ? <p className="muted ship-field-wide">{jobState.ok}</p> : null}
          </form>
        </section>

        <section className="calc-col panel">
          <h2 className="section-rule">Active refinery timers ({activeJobs.length})</h2>
          {activeJobs.length === 0 ? (
            <p className="muted">No active refinery jobs. Start a timer to track pickup times.</p>
          ) : (
            <ul className="spec-list">
              {activeJobs.map((job) => {
                const { label, ready } = formatRemaining(job.completes_at, nowMs)
                return (
                  <li key={job.id}>
                    <span>
                      {job.station} · {job.method}
                    </span>
                    <strong>
                      {job.ore} · {Number(job.output_scu).toFixed(1)} SCU
                    </strong>
                    <em className={ready ? "chip chip-hot" : "muted"}>{label}</em>
                    <div className="ship-actions" style={{ marginTop: "0.35rem", marginBottom: 0 }}>
                      <form action={markRefineryCollected}>
                        <input type="hidden" name="id" value={job.id} />
                        <button className="btn btn-ghost" type="submit">
                          Collected
                        </button>
                      </form>
                      <form action={deleteRefineryJob}>
                        <input type="hidden" name="id" value={job.id} />
                        <button className="btn btn-ghost" type="submit">
                          Delete
                        </button>
                      </form>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>

      <section className="ship-section">
        <h2 className="section-rule">Recent mining journal ({logs.length})</h2>
        {logs.length === 0 ? (
          <p className="muted">No mining runs logged yet.</p>
        ) : (
          <ul className="spec-list">
            {logs.map((row) => (
              <li key={row.id}>
                <span>
                  {row.system} · {row.location} · {row.ship}
                </span>
                <strong>
                  {row.ore} · {Number(row.scu).toFixed(1)} SCU · {row.estimated_auec.toLocaleString("en-US")} aUEC
                </strong>
                <em>
                  {new Date(row.logged_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  {row.notes ? ` — ${row.notes}` : ""}
                </em>
                <form action={deleteMiningLog} style={{ marginTop: "0.25rem" }}>
                  <input type="hidden" name="id" value={row.id} />
                  <button className="btn btn-ghost" type="submit">
                    Remove
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
