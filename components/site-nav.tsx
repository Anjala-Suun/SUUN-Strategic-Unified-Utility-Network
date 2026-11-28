"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useLayoutEffect, useState, type ReactNode } from "react"
import { ThemeToggle } from "@/components/theme-toggle"
import { NAV_ITEMS } from "@/lib/org"

const SHORT_LABEL: Record<string, string> = {
  "/": "Home",
  "/about": "About",
  "/roster": "Roster",
  "/ships": "Ships",
  "/operations": "Operations",
  "/mining": "Mining",
  "/media": "Media",
}

function isCurrent(pathname: string, href: string) {
  if (href === "/") return pathname === "/"
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function SiteNav({ cta }: { cta: ReactNode }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useLayoutEffect(() => {
    const header = document.querySelector<HTMLElement>(".site-header")
    if (!header) return
    // The open menu is position:fixed, so this measurement is not an input to
    // the header's own height. Writing it back into --header-h grows the nav
    // forever, because the nav's min-height is that variable.
    const sync = () => {
      document.documentElement.style.setProperty("--site-header-offset", `${header.offsetHeight}px`)
    }
    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(header)
    return () => {
      observer.disconnect()
      document.documentElement.style.removeProperty("--site-header-offset")
    }
  }, [])

  useEffect(() => {
    document.documentElement.toggleAttribute("data-nav-open", open)
    return () => document.documentElement.removeAttribute("data-nav-open")
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  return (
    <>
      <ul className={open ? "nav-links is-open" : "nav-links"} id="nav-links">
        {NAV_ITEMS.map((item, index) => {
          const current = isCurrent(pathname, item.href)
          const number = String(index + 1).padStart(2, "0")
          return (
            <li key={item.href}>
              <Link href={item.href} aria-current={current ? "page" : undefined}>
                <span>{number}</span>
                {SHORT_LABEL[item.href] ?? item.label}
              </Link>
            </li>
          )
        })}
        <li onClick={() => setOpen(false)}>{cta}</li>
      </ul>
      <div className="nav-tools">
        <ThemeToggle />
        <button
          className="menu-btn"
          type="button"
          aria-expanded={open}
          aria-controls="nav-links"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
    </>
  )
}
