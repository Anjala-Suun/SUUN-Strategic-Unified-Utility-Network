import { connection } from "next/server"
import { probeSources, type SourceState } from "@/lib/api/status"

const LABEL: Record<SourceState, string> = {
  ok: "OK",
  missing_key: "Missing key",
  error: "Error",
}

const TONE: Record<SourceState, string> = {
  ok: "bg-status-ok/15 text-status-ok",
  missing_key: "bg-status-missing/15 text-status-missing",
  error: "bg-status-error/15 text-status-error",
}

export async function StatusBoard() {
  await connection()
  const sources = await probeSources()
  return (
    <ul className="grid gap-3">
      {sources.map((source) => (
        <li key={source.id} className="rounded-2xl border border-border bg-card p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-heading text-lg font-semibold">{source.name}</h2>
              <p className="mt-1 font-mono text-xs text-muted-foreground">{source.endpoint}</p>
            </div>
            <p className={`rounded-full px-2.5 py-1 text-xs font-medium ${TONE[source.state]}`}>
              {LABEL[source.state]}
            </p>
          </div>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{source.detail}</p>
          {source.latencyMs !== null ? (
            <p className="mt-2 text-xs text-muted-foreground">{source.latencyMs} ms this request</p>
          ) : null}
        </li>
      ))}
    </ul>
  )
}

export function StatusFallback() {
  return (
    <div className="grid gap-3" aria-hidden="true">
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} className="h-24 animate-pulse rounded-2xl bg-card" />
      ))}
    </div>
  )
}
