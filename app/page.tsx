import Image from "next/image"
import Link from "next/link"
import { Suspense } from "react"
import { LiveOrg, LiveOrgFallback } from "@/components/live-org"
import { ServiceBadge } from "@/components/service-badge"

const SERVICES = [
  { n: "01", title: "Mining", detail: "Survey first, cut clean." },
  { n: "02", title: "Salvage", detail: "Nothing useful left to drift." },
  { n: "03", title: "Cargo", detail: "Carried in trust, delivered whole." },
  { n: "04", title: "Recovery", detail: "What's lost, brought home." },
  { n: "05", title: "Repair", detail: "Hulls mended, made ready." },
] as const

export default function HomePage() {
  return (
    <>
      <section className="split" aria-label="Home hero">
        <div className="plate">
          <div className="clip">
            <Image
              className="plate-photo"
              src="/ships/prospector.webp"
              alt="MISC Prospector mining in full color"
              fill
              priority
              sizes="(min-width: 900px) 42vw, 100vw"
            />
            <span className="sweep" aria-hidden="true" />
          </div>
          <span className="vert">Faith · Work · Stewardship</span>
          <div className="plate-cap">
            Plate 01
            <b>Claim SB-117 · Prospector</b>
          </div>
          <ServiceBadge />
        </div>
        <div className="editorial">
          <p className="kicker">Christian faith-based · freelance industrial</p>
          <h1>
            <span className="l">
              <span>Honest work</span>
            </span>
            <span className="l">
              <span>in the cold</span>
            </span>
            <span className="l">
              <span>dark.</span>
            </span>
          </h1>
          <p className="lede">
            A small crew for mining, salvage, cargo, recovery, and repair — steady hands, clear logs,
            and a promise kept at every dock.
          </p>
          <div className="actions">
            <Link className="btn btn-primary" href="/sign-in">
              Join the crew →
            </Link>
            <Link className="btn btn-ghost" href="/about">
              Read the charter
            </Link>
          </div>
          <ul className="index">
            {SERVICES.map((item) => (
              <li key={item.n}>
                <span className="n">{item.n}</span>
                <div>
                  <h2>{item.title}</h2>
                  <p>{item.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="dispatch" aria-label="Live organization">
        <p className="kicker">Live from RSI</p>
        <Suspense fallback={<LiveOrgFallback />}>
          <LiveOrg />
        </Suspense>
      </section>
    </>
  )
}
