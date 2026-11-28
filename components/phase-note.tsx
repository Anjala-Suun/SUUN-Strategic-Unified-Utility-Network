import type { ReactNode } from "react"

export function PhaseNote({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed border-border bg-card/70 px-4 py-3 text-sm leading-6 text-muted-foreground">
      {children}
    </p>
  )
}
