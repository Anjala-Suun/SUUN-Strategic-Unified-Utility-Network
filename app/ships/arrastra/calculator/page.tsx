import type { Metadata } from "next"
import Link from "next/link"
import { PageIntro } from "@/components/page-intro"
import { getWikiShipMatrix, getWikiVersion } from "@/lib/api/wiki"

export const metadata: Metadata = {
  title: "Arrastra calculator",
  description: "Why the Arrastra rock-break calculator is still a stub.",
}

export default async function ArrastraCalculatorPage() {
  const [matrix, version] = await Promise.all([
    getWikiShipMatrix("Arrastra").catch(() => null),
    getWikiVersion().catch(() => null),
  ])
  const loaners = Array.isArray(matrix?.loaner)
    ? matrix.loaner.flatMap((row) => {
        const name = row && typeof row === "object" && "name" in row ? String(row.name) : ""
        return name ? [name] : []
      })
    : []

  return (
    <div className="page-shell">
      <PageIntro eyebrow="Arrastra · concept" title="Calculator stub">
        <p>
          The Arrastra is not flyable{version ? ` in ${version}` : ""}. The brochure describes three
          remote mining lasers, and no API publishes their size. This page does not invent a break number.
        </p>
      </PageIntro>
      <div className="panel">
        <p className="eyebrow">Full data when flyable</p>
        <p>
          When the Wiki vehicle record exists, this calculator can sum power across the real heads and
          use the same community formula as the Prospector. Until then, loaner mining is the MOLE, which
          is not part of this hangar.
        </p>
        <p>{loaners.length ? `Ship Matrix loaners: ${loaners.join(", ")}.` : "Loaners did not load."}</p>
      </div>
      <p className="ship-actions">
        <Link className="btn btn-ghost" href="/ships/arrastra">
          Back to the Arrastra
        </Link>
        <Link className="btn btn-primary" href="/ships/prospector/calculator">
          Prospector calculator
        </Link>
      </p>
      <footer className="ship-sources">
        <p>
          Concept status from <a href="https://api.star-citizen.wiki">api.star-citizen.wiki</a> Ship
          Matrix. Laser size is absent from the brochure and from the live vehicle API.
        </p>
      </footer>
    </div>
  )
}
