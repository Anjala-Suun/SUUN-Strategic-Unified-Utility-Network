"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { NAV_ITEMS } from "@/lib/org"
import { cn } from "cn"

function isCurrent(pathname: string, href: string) {
  if (href === "/") return pathname === "/"
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function SiteNav() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  return (
    <nav aria-label="Primary" className="flex items-center gap-2">
      <button
        type="button"
        className="inline-flex h-11 items-center rounded-lg border border-border px-3 text-sm font-medium md:hidden"
        aria-expanded={open}
        aria-controls="mobile-nav"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? "Close" : "Menu"}
      </button>
      <ul className="hidden items-center gap-1 md:flex">
        {NAV_ITEMS.map((item) => {
          const current = isCurrent(pathname, item.href)
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "inline-flex h-10 items-center rounded-lg px-3 text-sm text-muted-foreground hover:bg-accent hover:text-foreground",
                  current && "bg-accent text-foreground",
                )}
              >
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
      {open ? (
        <ul
          id="mobile-nav"
          className="absolute inset-x-0 top-full border-b border-border bg-background px-4 py-3 md:hidden"
        >
          {NAV_ITEMS.map((item) => {
            const current = isCurrent(pathname, item.href)
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={current ? "page" : undefined}
                  className={cn(
                    "flex h-11 items-center rounded-lg px-2 text-base text-muted-foreground",
                    current && "bg-accent text-foreground",
                  )}
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>
      ) : null}
    </nav>
  )
}
