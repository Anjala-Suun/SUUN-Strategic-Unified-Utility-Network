import Image from "next/image"
import Link from "next/link"
import { Suspense } from "react"
import { LiveOrg, LiveOrgFallback } from "@/components/live-org"
import { ORG_NAME, ORG_RSI_URL, ORG_SID } from "@/lib/org"

const WORK = [
  { title: "Mining", detail: "Resource runs, refinery jobs, and crew who know the rocks." },
  { title: "Salvage", detail: "Recovery work and the parts worth bringing home." },
  { title: "Cargo", detail: "Hauling contracts and the logistics that keep them moving." },
  { title: "Repairs", detail: "Getting ships back in the air after a hard job." },
]

export default function HomePage() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-10">
      <section className="relative overflow-hidden rounded-2xl border border-border">
        <Image
          src="/brand/banner.jpg"
          alt=""
          width={1140}
          height={380}
          priority
          className="h-48 w-full object-cover sm:h-64"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/55 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 flex items-end gap-4 p-5 sm:p-7">
          <Image
            src="/brand/logo.png"
            alt=""
            width={72}
            height={72}
            className="size-16 rounded-full border border-border bg-background sm:size-[4.5rem]"
          />
          <div>
            <p className="text-xs font-medium tracking-[0.16em] text-primary uppercase">RSI org {ORG_SID}</p>
            <h1 className="font-heading text-3xl leading-none font-semibold tracking-tight sm:text-5xl">
              {ORG_NAME}
            </h1>
          </div>
        </div>
      </section>

      <p className="max-w-2xl text-base leading-7 text-muted-foreground">
        A small, Christian faith-based freelance industrial organization. The work is mining, salvage,
        cargo, and repairs. This site is the home for that crew, starting with the public profile.
      </p>

      <Suspense fallback={<LiveOrgFallback />}>
        <LiveOrg />
      </Suspense>

      <ul className="grid gap-3 sm:grid-cols-2">
        {WORK.map((item) => (
          <li key={item.title} className="rounded-2xl border border-border bg-card p-5">
            <h2 className="font-heading text-xl font-semibold">{item.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.detail}</p>
          </li>
        ))}
      </ul>

      <p className="text-sm leading-6 text-muted-foreground">
        Public RSI profile:{" "}
        <a className="text-foreground underline-offset-4 hover:underline" href={ORG_RSI_URL}>
          robertsspaceindustries.com/orgs/{ORG_SID}
        </a>
        . The logo and banner on this page are the current RSI artwork, used here as placeholders.
      </p>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          href="/roster"
          className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
        >
          View the roster
        </Link>
        <Link
          href="/about"
          className="inline-flex h-11 items-center justify-center rounded-lg border border-border px-4 text-sm font-medium"
        >
          About and lore
        </Link>
      </div>
    </div>
  )
}
