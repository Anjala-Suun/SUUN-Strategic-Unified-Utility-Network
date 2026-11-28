"use client"

import { useLayoutEffect, useState } from "react"
import { THEME_STORAGE_KEY } from "@/lib/theme"

function readTheme(): "light" | "dark" {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light"
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">("light")

  useLayoutEffect(() => {
    setTheme(readTheme())
    let media: MediaQueryList | null = null
    const onChange = (event: MediaQueryListEvent) => {
      try {
        if (localStorage.getItem(THEME_STORAGE_KEY)) return
      } catch {
        return
      }
      const next = event.matches ? "dark" : "light"
      document.documentElement.setAttribute("data-theme", next)
      setTheme(next)
    }
    try {
      if (!localStorage.getItem(THEME_STORAGE_KEY)) {
        media = window.matchMedia("(prefers-color-scheme: dark)")
        media.addEventListener("change", onChange)
      }
    } catch {
      media = null
    }
    return () => media?.removeEventListener("change", onChange)
  }, [])

  function toggle() {
    const next = readTheme() === "dark" ? "light" : "dark"
    document.documentElement.setAttribute("data-theme", next)
    setTheme(next)
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      // Preference stays for this view when storage is blocked.
    }
  }

  const dark = theme === "dark"

  return (
    <button
      className="theme-toggle"
      type="button"
      aria-pressed={dark}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={toggle}
    >
      <svg
        className="icon-moon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M21 14.3A8.5 8.5 0 1 1 9.7 3 7 7 0 0 0 21 14.3z" />
      </svg>
      <svg
        className="icon-sun"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 3v1.5M12 19.5V21M4.9 4.9l1.1 1.1M18 18l1.1 1.1M3 12h1.5M19.5 12H21M4.9 19.1L6 18M18 6l1.1-1.1" />
      </svg>
    </button>
  )
}
