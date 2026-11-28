import type { Metadata } from "next"
import { Suspense } from "react"
import { PageIntro } from "@/components/page-intro"
import { RosterFallback, RosterList } from "@/components/roster-list"
import { ORG_NAME, ORG_SID } from "@/lib/org"

export const metadata: Metadata = {
  title: "Roster",
  description: `Members of ${ORG_NAME}, RSI org ${ORG_SID}.`,
}

export default function RosterPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <PageIntro eyebrow="Public" title="Roster">
        <p>
          Handle, display name, rank, and avatar for {ORG_NAME}, read from the unofficial Star Citizen
          API. Names link to the public RSI citizen page.
        </p>
      </PageIntro>
      <Suspense fallback={<RosterFallback />}>
        <RosterList />
      </Suspense>
    </div>
  )
}
