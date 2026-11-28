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
    <div className="form-narrow">
      {sent ? (
        <p className="alert" role="status">
          Check that inbox for a sign-in link. It expires in about an hour, and you can request
          another after a minute.
        </p>
      ) : null}
      {error ? (
        <p className="alert alert-error" role="alert">
          {error}
        </p>
      ) : null}
      <form action={sendMagicLink} className="form-narrow">
        <label className="field-label" htmlFor="email">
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
        />
        <Button type="submit">Email me a link</Button>
      </form>
    </div>
  )
}

export default function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  return (
    <div className="page-shell">
      <PageIntro eyebrow="Members" title="Sign in">
        <p>
          Members of {ORG_NAME} will use an email link. No password. The private tools behind this
          door are still placeholders.
        </p>
      </PageIntro>
      <Suspense fallback={<p className="muted">Loading the form…</p>}>
        <SignInPanel searchParams={searchParams} />
      </Suspense>
    </div>
  )
}
