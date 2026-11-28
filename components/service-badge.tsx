"use client"

import Image from "next/image"
import { useLayoutEffect, useRef } from "react"

const WORDS = [
  { word: "MINING", startOffset: "0" },
  { word: "SALVAGE", startOffset: "85.907953" },
  { word: "CARGO", startOffset: "185.925281" },
  { word: "RECOVERY", startOffset: "272.114484" },
  { word: "REPAIR", startOffset: "386.850562" },
] as const

export function ServiceBadge() {
  const pathRef = useRef<SVGPathElement>(null)
  const textRefs = useRef<Array<SVGTextPathElement | null>>([])

  useLayoutEffect(() => {
    let cancelled = false

    function layout() {
      if (cancelled) return
      const path = pathRef.current
      const nodes = textRefs.current.filter((node): node is SVGTextPathElement => node !== null)
      if (!path || nodes.length !== WORDS.length) return
      const lengths = nodes.map((node) => node.getComputedTextLength())
      if (lengths.some((length) => length <= 0)) return
      const circumference = path.getTotalLength()
      const gap = (circumference - lengths.reduce((sum, length) => sum + length, 0)) / nodes.length
      let consumed = 0
      nodes.forEach((node, index) => {
        node.setAttribute("startOffset", String(consumed + index * gap))
        consumed += lengths[index] ?? 0
      })
    }

    layout()
    const ready = document.fonts?.ready
    ready?.then(layout).catch(() => layout())
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="badge" aria-hidden="true">
      <svg className="badge-spin" viewBox="0 0 200 200">
        <circle className="badge-ring" cx="100" cy="100" r="99" />
        <defs>
          <path
            ref={pathRef}
            id="badge-text-path"
            d="M100,100 m-75,0 a75,75 0 1,1 150,0 a75,75 0 1,1 -150,0"
          />
        </defs>
        {WORDS.map((item, index) => (
          <text key={item.word} className="badge-text" textAnchor="start">
            <textPath
              ref={(node) => {
                textRefs.current[index] = node
              }}
              href="#badge-text-path"
              startOffset={item.startOffset}
              textAnchor="start"
            >
              {item.word}
            </textPath>
          </text>
        ))}
      </svg>
      <span className="badge-disc">
        <Image src="/brand/logo.png" width={96} height={96} alt="" />
      </span>
    </div>
  )
}
