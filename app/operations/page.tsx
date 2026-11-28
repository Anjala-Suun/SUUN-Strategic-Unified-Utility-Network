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
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <PageIntro eyebrow="Members" title="Operations">
        <p>
          This area will be for signed-in members of {ORG_NAME}. Phase 1 only reserves the page.
        </p>
      </PageIntro>
      <ul className="mb-6 grid gap-3 sm:grid-cols-2">
        {LATER.map((item) => (
          <li key={item} className="rounded-2xl border border-border bg-card px-4 py-4 text-sm">
            {item}
          </li>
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
