import type { Metadata } from "next"
import { Barlow, Barlow_Condensed, Geist_Mono } from "next/font/google"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { ORG_NAME } from "@/lib/org"
import "./globals.css"

const body = Barlow({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
})

const display = Barlow_Condensed({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
})

const mono = Geist_Mono({
  variable: "--font-mono-face",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: {
    default: ORG_NAME,
    template: `%s · ${ORG_NAME}`,
  },
  description:
    "Personal site for Strategic Unified Utility Network, RSI org SBIND. A small, faith-based freelance industrial organization.",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable} ${mono.variable} dark h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <SiteHeader />
        <main id="content" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  )
}
