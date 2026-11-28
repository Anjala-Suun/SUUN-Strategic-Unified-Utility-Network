import type { Metadata } from "next"
import { Suspense } from "react"
import { PageIntro } from "@/components/page-intro"
import { StatusBoard, StatusFallback } from "@/components/status-board"
import { ORG_NAME } from "@/lib/org"

export const metadata: Metadata = {
  title: "API status",
  description: `Server-side API checks for the ${ORG_NAME} site.`,
}

export default function StatusPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <PageIntro eyebrow="Server" title="API status">
        <p>
          Each source is checked from the server with a small request. Keys never reach the browser.
          A missing key is reported without calling that API. Successful responses are cached: about
          15 minutes for keyed probes, and a day for the wiki version.
        </p>
      </PageIntro>
      <Suspense fallback={<StatusFallback />}>
        <StatusBoard />
      </Suspense>
    </div>
  )
}
