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
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <PageIntro eyebrow="Public" title="Media">
        <p>Videos and music for the organization will live here. Phase 1 only points at the channel.</p>
      </PageIntro>
      <div className="max-w-2xl space-y-4">
        <p className="text-base leading-7">
          YouTube channel{" "}
          <a className="text-foreground underline-offset-4 hover:underline" href={YOUTUBE_URL}>
            {YOUTUBE_HANDLE}
          </a>
          .
        </p>
        <PhaseNote>
          Embedded videos and a music section come later. This page does not pull the channel feed yet.
        </PhaseNote>
      </div>
    </div>
  )
}
