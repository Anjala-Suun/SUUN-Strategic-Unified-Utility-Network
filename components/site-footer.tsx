import Link from "next/link"
import { ORG_NAME, ORG_RSI_URL, ORG_SID } from "@/lib/org"

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-8 text-sm leading-6 text-muted-foreground sm:px-6">
        <p>
          {ORG_NAME} · RSI org{" "}
          <a className="text-foreground underline-offset-4 hover:underline" href={ORG_RSI_URL}>
            {ORG_SID}
          </a>
        </p>
        <p>
          Unofficial fan site. Not affiliated with Cloud Imperium Games or Roberts Space Industries.
          Game reference data may be drawn from the{" "}
          <a
            className="text-foreground underline-offset-4 hover:underline"
            href="https://api.star-citizen.wiki"
          >
            Star Citizen Wiki API
          </a>{" "}
          (api.star-citizen.wiki).
        </p>
        <p>
          <Link className="text-foreground underline-offset-4 hover:underline" href="/status">
            API status
          </Link>
        </p>
      </div>
    </footer>
  )
}
