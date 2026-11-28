import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import Image from "next/image"
import { PageIntro } from "@/components/page-intro"
import { MediaThumb } from "@/components/ships/media-thumb"
import { OreGuide } from "@/components/ships/ore-guide"
import { HANGAR } from "@/lib/ships/hangar"
import { loadShip } from "@/lib/ships/data"
import { shipArt } from "@/lib/ships/local-media"
import { ARRASTRA_SPECS, RAFT_REPAIR_NOTE, SRV_REPAIR_NOTE, VULCAN_GEAR, VULCAN_SPECS } from "@/lib/ships/specs"

export function generateStaticParams() {
  return HANGAR.map((ship) => ({ slug: ship.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const ship = HANGAR.find((item) => item.slug === slug)
  return {
    title: ship?.matrixName ?? "Ship",
    description: ship
      ? `${ship.matrixName} in the SUUN industrial hangar.`
      : "Ship",
  }
}

export default async function ShipPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const ship = await loadShip(slug)
  if (!ship) notFound()

  return (
    <div className="page-shell ship-page">
      <PageIntro eyebrow={ship.concept ? "Concept" : ship.role} title={ship.name}>
        <p>
          {ship.manufacturer}
          {ship.version ? ` · patch ${ship.version}` : ""}.
        </p>
      </PageIntro>
      <ul className="data-tiles ship-facts">
        {[
          ["Size", ship.size],
          ["Crew", ship.crew],
          ["Capacity", ship.capacity],
          ["Status", ship.statusLabel],
        ].map(([label, value]) => (
          <li key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </li>
        ))}
      </ul>
      {ship.image ? (
        <figure className="ship-hero">
          <Image
            src={ship.image}
            alt={shipArt(ship.slug)?.alt ?? ship.name}
            fill
            priority
            sizes="(min-width: 1100px) 1500px, 100vw"
          />
        </figure>
      ) : (
        <figure className="ship-hero">
          <MediaThumb src={null} alt={ship.name} kind="ship" large />
        </figure>
      )}
      {shipArt(ship.slug) ? (
        <p className="ship-credit muted">
          Image: {shipArt(ship.slug)?.credit}.{" "}
          <a href={shipArt(ship.slug)?.sourceUrl}>Source</a>. Self-hosted, not hotlinked.
        </p>
      ) : null}
      {ship.dimensions ? <p className="lede">{ship.dimensions}</p> : null}
      {ship.capacityNote ? <p className="muted">{ship.capacityNote}</p> : null}
      {ship.calculatorHref ? (
        <p className="ship-actions">
          <Link className="btn btn-primary" href={ship.calculatorHref}>
            {ship.concept ? "Calculator stub" : "Rock-break calculator"}
          </Link>
        </p>
      ) : null}

      {ship.slug === "arrastra" || ship.slug === "vulcan" ? (
        <section className="ship-section">
          <h2>Sourced specifications</h2>
          <p className="muted">Concept-only. A value stays TBA when no brochure, Q&amp;A, or datamine states it.</p>
          <ul className="data-tiles">
            {(ship.slug === "arrastra" ? ARRASTRA_SPECS : VULCAN_SPECS).map((row) => (
              <li key={row.label}>
                <span>{row.label}</span>
                <strong>{row.value}</strong>
                <em>{row.source}</em>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {ship.slug === "vulcan" ? (
        <section className="ship-section">
          <h2>Repair gear</h2>
          <ul className="data-tiles">
            {VULCAN_GEAR.map((row) => (
              <li key={row.name}>
                <span>{row.name}</span>
                <strong>
                  {row.quantity}. Stats {row.stats}
                </strong>
                <em>
                  {row.role} {row.source}
                </em>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {ship.slug === "srv" ? <p>{SRV_REPAIR_NOTE}</p> : null}
      {ship.slug === "raft" ? <p>{RAFT_REPAIR_NOTE}</p> : null}

      {ship.slug === "prospector" ? <OreGuide method="ship" title="Where ship-mined ore is found" /> : null}
      {ship.slug === "arrastra" ? (
        <>
          <OreGuide method="ship" title="Where ship-mined ore is found" />
          <OreGuide method="roc" title="ROC gems the garage can carry" />
        </>
      ) : null}

      {ship.concept ? (
        <section className="ship-section">
          <h2>Not flyable yet</h2>
          <details className="fold">
            <summary>Brochure notes ({ship.conceptNotes.length})</summary>
            <ul className="choice-list">
              {ship.conceptNotes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </details>
          {ship.loaners.length ? (
            <p>
              Loaners from the Ship Matrix: {ship.loaners.map((loaner) => loaner.name).join(", ")}.
            </p>
          ) : (
            <p className="muted">The Ship Matrix did not list loaners on this read.</p>
          )}
        </section>
      ) : (
        <>
          <section className="ship-section">
            <h2>Hardpoints</h2>
            <ul className="data-tiles">
              {ship.hardpoints.map((row) => (
                <li key={row.label}>
                  <span>{row.label}</span>
                  <strong>{row.fit}</strong>
                  <em>{row.stock}</em>
                </li>
              ))}
            </ul>
          </section>
          <section className="ship-section">
            <h2>Defense</h2>
            {ship.defense.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </section>
          {ship.utility.length ? (
            <section className="ship-section">
              <h2>Working gear</h2>
              {ship.utility.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </section>
          ) : null}
          {ship.miningHeads.length ? (
            <section className="ship-section">
              <h2>Mining heads that fit</h2>
              <ul className="data-tiles">
                {ship.miningHeads.map((head) => (
                  <li key={head.id}>
                    <MediaThumb src={head.image} alt={head.name} kind="laser" />
                    <span>{head.name}</span>
                    <strong>{head.maxPower.toLocaleString("en-US")} power</strong>
                    <em>
                      {head.slots} slots · resistance {head.resistance}%
                    </em>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {ship.salvageHeads.length ? (
            <section className="ship-section">
              <h2>Salvage heads</h2>
              <ul className="data-tiles">
                {ship.salvageHeads.map((head) => (
                  <li key={head.name}>
                    <span>{head.name}</span>
                    <strong>S{head.size}</strong>
                    <em>{head.slots ? `${head.slots} modifier slots` : "Modifier slots not listed"}</em>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          <section className="ship-section">
            <h2>Recommended for the job</h2>
            <p className="muted">
              Scored from the Wiki catalog for this patch, with a small preference for industrial parts.
              A starting point, not a guarantee.
            </p>
            <ul className="spec-list spec-compact">
              {ship.recommendations.map((row) => (
                <li key={row.slot}>
                  <span>{row.slot}</span>
                  <strong>{row.pick}</strong>
                  <em>
                    Stock {row.stock}. {row.why}
                    {row.buy ? ` Buy: ${row.buy}.` : ""}
                  </em>
                </li>
              ))}
            </ul>
          </section>
          {ship.roleNotes.map((note) => (
            <p key={note}>{note}</p>
          ))}
        </>
      )}

      <footer className="ship-sources">
        <p>
          Ship specs from{" "}
          <a href="https://api.star-citizen.wiki">api.star-citizen.wiki</a> /{" "}
          <a href="https://star-citizen.wiki">star-citizen.wiki</a> and{" "}
          <a href="https://starcitizen.tools">starcitizen.tools</a>
          {ship.version ? ` · ${ship.version}` : ""}. Concept numbers are from the RSI brochure and Q&amp;A,
          cited on each row. Ore places come from{" "}
          <a href="https://starvein.app/en/api-docs">STARVEIN</a>, with{" "}
          <a href="https://uexcorp.space/api/documentation/">UEX</a> only if STARVEIN has no places. Photos are
          self-hosted copies of Wiki and RSI concept art. Prices, when shown, come from the Wiki&apos;s UEX
          feed. Check the page again after a patch.
        </p>
      </footer>
    </div>
  )
}
