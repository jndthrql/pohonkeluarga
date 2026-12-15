import { createFileRoute, redirect } from "@tanstack/react-router"
import { AuthForm, safeNext } from "@/components/auth-form"
import { getPortalStatus } from "@/functions/trees"

export const Route = createFileRoute("/signup")({
  validateSearch: (search: Record<string, unknown>) => ({ next: safeNext(search.next) }),
  beforeLoad: async ({ search }) => {
    const status = await getPortalStatus()
    if (status.viewer) throw redirect({ to: search.next })
    return { status }
  },
  component: Page,
})

function Page() {
  const { next } = Route.useSearch()
  const { status } = Route.useRouteContext()
  return <AuthForm mode="signup" next={next} inviteOnly={!status.bootstrapOpen} />
}
