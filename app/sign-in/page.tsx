import type { Metadata } from "next"
import { Suspense } from "react"
import { PageIntro } from "@/components/page-intro"
import { signInWithDiscord } from "@/lib/auth/actions"
import { ORG_NAME } from "@/lib/org"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Sign in",
  description: `Discord sign-in for ${ORG_NAME}.`,
}

const STATUS: Record<string, string> = {
  config: "Sign-in is not configured yet. Add the Supabase URL and anon key.",
  discord: "Discord did not start. Try again in a minute.",
  callback: "That Discord sign-in could not be finished.",
  session: "Sign in with Discord before linking an RSI handle.",
}

async function SignInPanel({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  const params = await searchParams
  const message = params.status ? STATUS[params.status] : null

  return (
    <div className="form-narrow">
      {message ? (
        <p className="alert alert-error" role="alert">
          {message}
        </p>
      ) : null}
      <form action={signInWithDiscord}>
        <Button type="submit">Sign in with Discord</Button>
      </form>
    </div>
  )
}

export default function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  return (
    <div className="page-shell">
      <PageIntro eyebrow="Members" title="Sign in">
        <p>
          Members of {ORG_NAME} sign in with Discord. No password. After that, the account page can
          link a public RSI handle.
        </p>
      </PageIntro>
      <Suspense fallback={<p className="muted">Loading sign-in…</p>}>
        <SignInPanel searchParams={searchParams} />
      </Suspense>
    </div>
  )
}
