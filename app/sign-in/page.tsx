import type { Metadata } from "next"
import { Suspense } from "react"
import { PageIntro } from "@/components/page-intro"
import { sendMagicLink } from "@/lib/auth/actions"
import { ORG_NAME } from "@/lib/org"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export const metadata: Metadata = {
  title: "Sign in",
  description: `Email magic-link sign-in for ${ORG_NAME}.`,
}

async function SignInPanel({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; sent?: string }>
}) {
  const params = await searchParams
  const error = params.error
  const sent = params.sent === "1"

  return (
    <div className="max-w-md space-y-4">
      {sent ? (
        <p className="rounded-xl border border-border bg-card px-4 py-3 text-sm leading-6" role="status">
          Check that inbox for a sign-in link. It expires in about an hour, and you can request
          another after a minute.
        </p>
      ) : null}
      {error ? (
        <p className="rounded-xl border border-destructive/40 bg-card px-4 py-3 text-sm leading-6 text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      <form action={sendMagicLink} className="space-y-3">
        <label className="block text-sm font-medium" htmlFor="email">
          Email
        </label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          placeholder="you@example.com"
          className="h-11 text-base md:text-base"
        />
        <Button type="submit" className="h-11 px-4 text-base">
          Email me a link
        </Button>
      </form>
    </div>
  )
}

export default function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <PageIntro eyebrow="Members" title="Sign in">
        <p>
          Members of {ORG_NAME} will use an email link. No password. The private tools behind this
          door are still placeholders.
        </p>
      </PageIntro>
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading the form…</p>}>
        <SignInPanel searchParams={searchParams} />
      </Suspense>
    </div>
  )
}
