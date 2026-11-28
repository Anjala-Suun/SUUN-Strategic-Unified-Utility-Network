import type { Metadata } from "next"
import Link from "next/link"
import { PageIntro } from "@/components/page-intro"
import { PhaseNote } from "@/components/phase-note"
import { ORG_NAME } from "@/lib/org"

export const metadata: Metadata = {
  title: "Operations",
  description: `Member operations for ${ORG_NAME}.`,
}

const LATER = [
  "Operation sign-ups",
  "Mining-op crew tracking",
  "Payout split calculator",
  "Receipts and an aUEC ledger",
]

export default function OperationsPage() {
  return (
    <div className="page-shell">
      <PageIntro eyebrow="Members" title="Operations">
        <p>
          This area will be for signed-in members of {ORG_NAME}. Phase 1 only reserves the page.
        </p>
      </PageIntro>
      <ul className="later-list">
        {LATER.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <PhaseNote>
        Sign-in is already wired with an email magic link. The member tools themselves are not built
        yet.{" "}
        <Link className="text-foreground underline-offset-4 hover:underline" href="/sign-in">
          Sign in
        </Link>
        .
      </PhaseNote>
    </div>
  )
}
