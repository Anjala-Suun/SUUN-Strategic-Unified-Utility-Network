import type { ReactNode } from "react"

export function PhaseNote({ children }: { children: ReactNode }) {
  return <p className="phase-note">{children}</p>
}
