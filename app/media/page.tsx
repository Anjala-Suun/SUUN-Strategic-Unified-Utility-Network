import type { Metadata } from "next"
import { PageIntro } from "@/components/page-intro"
import { PhaseNote } from "@/components/phase-note"
import { ORG_NAME, YOUTUBE_HANDLE, YOUTUBE_URL } from "@/lib/org"

export const metadata: Metadata = {
  title: "Media",
  description: `Video and music for ${ORG_NAME}.`,
}

export default function MediaPage() {
  return (
    <div className="page-shell">
      <PageIntro eyebrow="Public" title="Media">
        <p>Videos and music for the organization will live here. Phase 1 only points at the channel.</p>
      </PageIntro>
      <div className="stack">
        <p className="lede">
          YouTube channel <a href={YOUTUBE_URL}>{YOUTUBE_HANDLE}</a>.
        </p>
        <PhaseNote>
          Embedded videos and a music section come later. This page does not pull the channel feed yet.
        </PhaseNote>
      </div>
    </div>
  )
}
