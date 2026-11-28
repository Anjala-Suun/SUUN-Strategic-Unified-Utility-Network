import Link from "next/link"
import { ORG_NAME } from "@/lib/org"

export default function NotFound() {
  return (
    <div className="page-shell">
      <p className="kicker">404</p>
      <h1 className="page-title">That page is not on this site</h1>
      <p className="lede">{ORG_NAME} does not have a page at this address.</p>
      <div className="actions">
        <Link className="btn btn-primary" href="/">
          Back home
        </Link>
      </div>
    </div>
  )
}
