import type { Metadata } from "next"
import Link from "next/link"
import { PageIntro } from "@/components/page-intro"
import { MediaThumb } from "@/components/ships/media-thumb"
import { loadHangar } from "@/lib/ships/data"

export const metadata: Metadata = {
  title: "Ships",
  description: "Tanja's industrial hangar: Prospector, Vulture, RAFT, SRV, and the Arrastra and Vulcan concepts.",
}

export default async function ShipsPage() {
  const { version, cards } = await loadHangar()
  return (
    <div className="page-shell">
      <PageIntro eyebrow="Hangar" title="Industrial ships">
        <p>
          Six hulls only: mining, salvage, freight, and recovery. No warships. Specs are read from the
          Star Citizen Wiki{version ? ` at ${version}` : ""}. Arrastra and Vulcan are still concepts.
        </p>
      </PageIntro>
      <ul className="ship-grid">
        {cards.map((ship) => (
          <li key={ship.slug}>
            <Link className="panel ship-card" href={`/ships/${ship.slug}`}>
              <MediaThumb src={ship.image} alt={ship.name} kind="ship" />
              <p className={ship.concept ? "ship-badge ship-badge-concept" : "ship-badge"}>
                {ship.concept ? "Concept" : "Flyable"}
              </p>
              <h2>{ship.name}</h2>
              <p className="muted">{ship.manufacturer}</p>
              <p>{ship.role}</p>
              <p className="ship-meta">
                <span>{ship.capacity}</span>
                <span>Crew {ship.crew}</span>
              </p>
              {ship.loaded ? null : <p className="muted">Live specs did not load.</p>}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
