import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { PageIntro } from "@/components/page-intro"
import { RockCalculator } from "@/components/ships/rock-calculator"
import { loadCalculatorCatalog } from "@/lib/ships/data"

export const metadata: Metadata = {
  title: "Prospector calculator",
  description: "Rock-break calculator for the Prospector's size-1 mining laser.",
}

export default async function ProspectorCalculatorPage() {
  const catalog = await loadCalculatorCatalog()
  return (
    <div className="page-shell">
      <PageIntro eyebrow="Prospector · S1" title="Rock-break calculator">
        <p>
          One size-1 head, its module slots, and a single gadget. Mass and resistance come from the
          scanner. Instability is optional and does not decide the break.
          {catalog.version ? ` Catalog ${catalog.version}.` : ""}
        </p>
      </PageIntro>
      <figure className="ship-hero">
        <Image
          src="/ships/prospector.webp"
          alt="MISC Prospector in full color"
          fill
          priority
          sizes="(min-width: 1100px) 1500px, 100vw"
        />
      </figure>
      <p className="ship-actions">
        <Link className="btn btn-ghost" href="/ships/prospector">
          Back to the Prospector
        </Link>
      </p>
      <RockCalculator
        heads={catalog.heads}
        modules={catalog.modules}
        gadgets={catalog.gadgets}
        presets={catalog.presets}
        presetNote={catalog.presetNote}
      />
      <footer className="ship-sources">
        <p>
          Community formula, not a CIG equation. Credits:{" "}
          <a href="https://mort13.github.io/BreakabilityChart/">Mort13</a>,{" "}
          <a href="https://grimhex.net/tools/mining/calculator">Grimhex</a>,{" "}
          <a href="https://uverse.space/mining/fracture">UVerse</a>,{" "}
          <a href="https://www.dystopiandynasty.org/breaker">DCal Breaker</a>. Concepts only from{" "}
          <a href="https://support.robertsspaceindustries.com/hc/en-us/articles/360007611573-Mining-Basics">
            CIG Mining Basics
          </a>
          . Laser stats from <a href="https://api.star-citizen.wiki">api.star-citizen.wiki</a>
          {catalog.presets.length ? " and rock presets from Motherlode" : ""}. Re-check after a major patch.
        </p>
      </footer>
    </div>
  )
}
