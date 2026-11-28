import { connection } from "next/server"
import { probeSources, type SourceState } from "@/lib/api/status"

const LABEL: Record<SourceState, string> = {
  ok: "OK",
  missing_key: "Missing key",
  error: "Error",
}

export async function StatusBoard() {
  await connection()
  const sources = await probeSources()
  return (
    <ul className="status-list">
      {sources.map((source) => (
        <li key={source.id} className="panel">
          <div className="status-top">
            <div>
              <h2>{source.name}</h2>
              <p className="status-endpoint">{source.endpoint}</p>
            </div>
            <p className={`status-pill status-${source.state}`}>{LABEL[source.state]}</p>
          </div>
          <p className="status-detail">{source.detail}</p>
          {source.latencyMs !== null ? (
            <p className="muted">{source.latencyMs} ms this request</p>
          ) : null}
        </li>
      ))}
    </ul>
  )
}

export function StatusFallback() {
  return (
    <div className="skeleton-stack" aria-hidden="true">
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} className="skeleton" />
      ))}
    </div>
  )
}
