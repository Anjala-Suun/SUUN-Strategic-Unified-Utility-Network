import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import Image from "next/image"
import { PageIntro } from "@/components/page-intro"
import { MediaThumb } from "@/components/ships/media-thumb"
import { HANGAR } from "@/lib/ships/hangar"
import { loadShip } from "@/lib/ships/data"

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
    <div className="page-shell">
      <PageIntro eyebrow={ship.concept ? "Concept" : ship.role} title={ship.name}>
        <p>
          {ship.manufacturer}. {ship.size}. Crew {ship.crew}. {ship.capacity}. Status {ship.statusLabel}.
          {ship.version ? ` Patch ${ship.version}.` : ""}
        </p>
      </PageIntro>
      {ship.slug === "prospector" ? (
        <figure className="ship-hero">
          <Image
            src="/ships/prospector.webp"
            alt="MISC Prospector in full color"
            fill
            priority
            sizes="(min-width: 1100px) 1500px, 100vw"
          />
        </figure>
      ) : (
        <figure className="ship-hero">
          <MediaThumb src={ship.image} alt="" kind="ship" large />
        </figure>
      )}
      {ship.dimensions ? <p className="lede">{ship.dimensions}</p> : null}
      {ship.capacityNote ? <p className="muted">{ship.capacityNote}</p> : null}
      {ship.calculatorHref ? (
        <p className="ship-actions">
          <Link className="btn btn-primary" href={ship.calculatorHref}>
            {ship.concept ? "Calculator stub" : "Rock-break calculator"}
          </Link>
        </p>
      ) : null}

      {ship.concept ? (
        <section className="ship-section">
          <h2>Not flyable yet</h2>
          <ul className="choice-list">
            {ship.conceptNotes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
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
            <ul className="spec-list">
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
              <ul className="spec-list">
                {ship.miningHeads.map((head) => (
                  <li key={head.id}>
                    <MediaThumb src={head.image} alt="" kind="laser" />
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
              <ul className="spec-list">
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
            <ul className="spec-list">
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
          Ship specs and photos from{" "}
          <a href="https://api.star-citizen.wiki">api.star-citizen.wiki</a> /{" "}
          <a href="https://star-citizen.wiki">star-citizen.wiki</a> and{" "}
          <a href="https://starcitizen.tools">starcitizen.tools</a>
          {ship.version ? ` · ${ship.version}` : ""}. Prices, when shown, come from the Wiki&apos;s UEX
          feed. Check the page again after a patch.
        </p>
      </footer>
    </div>
  )
}
