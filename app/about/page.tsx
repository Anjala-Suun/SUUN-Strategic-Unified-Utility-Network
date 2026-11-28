import type { Metadata } from "next"
import { PageIntro } from "@/components/page-intro"
import { PhaseNote } from "@/components/phase-note"
import { ORG_NAME, ORG_RSI_URL, ORG_SID } from "@/lib/org"

export const metadata: Metadata = {
  title: "About",
  description: `About ${ORG_NAME}, a faith-based freelance industrial organization.`,
}

export default function AboutPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <PageIntro eyebrow="Public" title="About and lore">
        <p>
          {ORG_NAME} is a small Christian faith-based freelance industrial organization. Members take
          on mining, salvage, cargo, and repair work, and train together on those jobs. The RSI
          organization SID is {ORG_SID}.
        </p>
      </PageIntro>
      <div className="max-w-2xl space-y-4">
        <p className="text-base leading-7">
          The public RSI profile describes the crew as a dedicated collective specializing in resource
          extraction, asset recovery, and cargo, united around strategic operations.
        </p>
        <PhaseNote>
          History, manifesto, and charter will be laid out here in a later phase. Until then, the
          full write-up lives on the{" "}
          <a className="text-foreground underline-offset-4 hover:underline" href={ORG_RSI_URL}>
            RSI organization page
          </a>
          .
        </PhaseNote>
      </div>
    </div>
  )
}
