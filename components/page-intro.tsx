import type { ReactNode } from "react"

export function PageIntro({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string
  title: string
  children?: ReactNode
}) {
  return (
    <header className="page-intro">
      {eyebrow ? <p className="kicker">{eyebrow}</p> : null}
      <h1 className="page-title">{title}</h1>
      {children ? <div className="lede">{children}</div> : null}
    </header>
  )
}
