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
    <header className="mb-8 max-w-2xl">
      {eyebrow ? (
        <p className="mb-2 text-xs font-medium tracking-[0.16em] text-primary uppercase">{eyebrow}</p>
      ) : null}
      <h1 className="font-heading text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">{title}</h1>
      {children ? <div className="mt-3 space-y-3 text-base leading-7 text-muted-foreground">{children}</div> : null}
    </header>
  )
}
