import Link from "next/link"
import { ORG_NAME, ORG_RSI_URL, ORG_SID } from "@/lib/org"

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <p>
          <strong>{ORG_NAME}</strong>
          {" · RSI org "}
          <a href={ORG_RSI_URL}>{ORG_SID}</a>
        </p>
        <p>
          Unofficial fan site. Not affiliated with Cloud Imperium Games or Roberts Space Industries.
          Game reference data may be drawn from the{" "}
          <a href="https://api.star-citizen.wiki">Star Citizen Wiki API</a> (api.star-citizen.wiki).
        </p>
        <p>
          <Link href="/status">API status</Link>
        </p>
      </div>
    </footer>
  )
}
