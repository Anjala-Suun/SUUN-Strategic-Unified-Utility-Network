"use client"

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="page-shell">
      <p className="kicker">Dispatch</p>
      <h1 className="page-title">This page did not load</h1>
      <p className="lede">The request failed before the page could finish. Try it again.</p>
      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={reset}>
          Try again
        </button>
      </div>
    </div>
  )
}
