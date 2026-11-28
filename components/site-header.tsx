import Image from "next/image"
import Link from "next/link"
import { Suspense } from "react"
import { AccountLink } from "@/components/account-link"
import { SiteNav } from "@/components/site-nav"
import { ORG_NAME } from "@/lib/org"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur-md">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <div className="relative mx-auto flex min-h-16 w-full max-w-5xl items-center gap-3 px-4 sm:px-6">
        <Link href="/" className="flex min-w-0 flex-1 items-center gap-3">
          <Image
            src="/brand/logo.png"
            alt=""
            width={40}
            height={40}
            className="size-10 shrink-0 rounded-full"
            priority
          />
          <span className="font-heading text-sm leading-tight font-semibold tracking-tight sm:text-base">
            {ORG_NAME}
          </span>
        </Link>
        <SiteNav />
        <Suspense
          fallback={
            <Link href="/sign-in" className="inline-flex h-10 items-center px-3 text-sm font-medium text-primary">
              Sign in
            </Link>
          }
        >
          <AccountLink />
        </Suspense>
      </div>
    </header>
  )
}
