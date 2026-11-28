import Image from "next/image"
import Link from "next/link"
import { Suspense } from "react"
import { AccountLink } from "@/components/account-link"
import { SiteNav } from "@/components/site-nav"

export function SiteHeader() {
  return (
    <header className="site-header">
      <a className="skip" href="#content">
        Skip to content
      </a>
      <nav className="nav" aria-label="Primary">
        <Link className="brand" href="/">
          <Image src="/brand/logo.png" alt="" width={40} height={40} priority />
          <span>
            <b>SUUN</b>
            <small>Strategic Unified Utility Network</small>
          </span>
        </Link>
        <div className="nav-end">
          <SiteNav
            cta={
              <Suspense fallback={<Link className="cta" href="/sign-in">Sign in</Link>}>
                <AccountLink />
              </Suspense>
            }
          />
        </div>
      </nav>
    </header>
  )
}
