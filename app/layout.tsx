import type { Metadata } from "next"
import { Bricolage_Grotesque, Geist_Mono, Instrument_Sans } from "next/font/google"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { ORG_NAME } from "@/lib/org"
import { themeBootScript } from "@/lib/theme"
import "./globals.css"

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "https://suun-org.vercel.app"

const body = Instrument_Sans({
  variable: "--font-body-face",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
})

const display = Bricolage_Grotesque({
  variable: "--font-display-face",
  subsets: ["latin"],
  weight: ["500", "700", "800"],
  display: "swap",
})

const mono = Geist_Mono({
  variable: "--font-mono-face",
  subsets: ["latin"],
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: ORG_NAME,
    template: `%s · ${ORG_NAME}`,
  },
  description:
    "A Christian faith-based freelance industrial crew for mining, salvage, cargo, recovery, and repair. RSI org SBIND.",
  robots: "index, follow, noai, noimageai",
  openGraph: {
    title: ORG_NAME,
    description:
      "A Christian faith-based freelance industrial crew for mining, salvage, cargo, recovery, and repair. RSI org SBIND.",
    images: [{ url: "/brand/icon.png", width: 512, height: 512, alt: "SUUN sun mark" }],
  },
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${body.variable} ${display.variable} ${mono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        <main id="content" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  )
}
