"use client"

import Image from "next/image"
import { useState } from "react"

export type MediaKind = "ship" | "laser" | "module" | "gadget" | "rock" | "salvage"

export function MediaThumb({
  src,
  alt,
  kind,
  large = false,
}: {
  src: string | null
  alt: string
  kind: MediaKind
  large?: boolean
}) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) return <CategoryMark kind={kind} large={large} label={alt} />
  return (
    <Image
      src={src}
      alt={alt}
      width={large ? 960 : 240}
      height={large ? 540 : 150}
      sizes={large ? "(min-width: 900px) 70vw, 100vw" : "240px"}
      className={large ? "media-hero" : "media-thumb"}
      onError={() => setFailed(true)}
    />
  )
}

export function CategoryMark({ kind, large = false, label }: { kind: MediaKind; large?: boolean; label: string }) {
  return (
    <span className={large ? "mark mark-large" : "mark"} role="img" aria-label={label}>
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <rect x="3" y="3" width="58" height="58" rx="4" />
        {kind === "ship" ? <path d="M8 40 L32 16 L56 40 L46 40 L46 48 L18 48 L18 40 Z" /> : null}
        {kind === "laser" ? <path d="M18 46 L32 12 L46 46 Z M28 46 H36" /> : null}
        {kind === "module" ? <path d="M16 20 H48 V44 H16 Z M24 20 V44 M32 20 V44 M40 20 V44" /> : null}
        {kind === "gadget" ? <circle cx="32" cy="32" r="12" /> : null}
        {kind === "rock" ? <path d="M14 40 L22 18 L40 14 L52 30 L46 48 L20 50 Z" /> : null}
        {kind === "salvage" ? <path d="M18 18 H46 L40 46 H24 Z" /> : null}
      </svg>
    </span>
  )
}
