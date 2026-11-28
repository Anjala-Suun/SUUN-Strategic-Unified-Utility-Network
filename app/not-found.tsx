import Link from "next/link"
import { ORG_NAME } from "@/lib/org"

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-16 sm:px-6">
      <h1 className="font-heading text-3xl font-semibold">That page is not on this site</h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        {ORG_NAME} does not have a page at this address.
      </p>
      <Link href="/" className="mt-6 inline-flex h-11 items-center text-sm font-medium text-primary">
        Back home
      </Link>
    </div>
  )
}
