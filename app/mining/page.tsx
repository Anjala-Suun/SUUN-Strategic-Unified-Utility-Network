import type { Metadata } from "next"
import { PageIntro } from "@/components/page-intro"
import { PhaseNote } from "@/components/phase-note"
import { ORG_NAME } from "@/lib/org"

export const metadata: Metadata = {
  title: "Mining Tracker",
  description: `Personal mining tracker for ${ORG_NAME}.`,
}

const LATER = [
  "Mining journal",
  "Ship roster",
  "Refinery job timers",
  "Ore locations",
  "Loadout tips",
  "Crafting planner",
]

export default function MiningPage() {
  return (
    <div className="page-shell">
      <PageIntro eyebrow="Personal" title="Mining tracker">
        <p>
          A private log for rocks, ships, and refinery jobs. It is separate from the shared member
          operations, and it is not built yet.
        </p>
      </PageIntro>
      <ul className="later-list">
        {LATER.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <PhaseNote>
        UEX, STARVEIN, Motherlode, and the Star Citizen Wiki API are already connected on the server
        for later reference data. Nothing on this page calls them yet.
      </PhaseNote>
    </div>
  )
}
