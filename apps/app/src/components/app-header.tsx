import type { ReactNode } from "react"
import { Link, useRouteContext, useRouter } from "@tanstack/react-router"
import { Check, GearSix, SignOut, Translate } from "@phosphor-icons/react/ssr"
import { BrandMark } from "@/components/brand-mark"
import { ThemeToggle } from "@/components/theme-toggle"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useT } from "@/i18n/context"
import { locales } from "@/i18n/format"
import { setLocale } from "@/i18n/locale"
import { authClient } from "@/lib/auth-client"
import { initials } from "@/lib/person"

const localeNames = { id: "Bahasa Indonesia", en: "English" } as const

export function AppHeader({ title, actions, account = true }: { title?: ReactNode; actions?: ReactNode; account?: boolean }) {
  const { t } = useT()
  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b border-border/80 bg-background/85 px-4 backdrop-blur-md">
      <Link
        to={account ? "/app" : "/"}
        aria-label={t("meta.app")}
        className="flex shrink-0 items-center gap-2.5 text-sm font-semibold tracking-tight"
      >
        <BrandMark className="size-6" />
        <span className="hidden font-heading text-[15px] font-semibold sm:inline">{t("meta.app")}</span>
      </Link>
      {title && (
        <>
          <span aria-hidden className="shrink-0 text-sm text-muted-foreground/50">
            /
          </span>
          <div className="flex min-w-0 items-center gap-2">{title}</div>
        </>
      )}
      <div className="ml-auto flex shrink-0 items-center gap-1.5">
        {actions}
        <ThemeToggle />
        {account && <AccountMenu />}
      </div>
    </header>
  )
}

function AccountMenu() {
  const { viewer } = useRouteContext({ from: "/app" })
  const { t, locale } = useT()
  const router = useRouter()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={viewer.name} className="rounded-full" />}>
        <Avatar className="size-7 ring-1 ring-border">
          <AvatarFallback className="text-xs font-semibold">{initials(viewer.name)}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex flex-col">
            <span className="truncate text-foreground">{viewer.name}</span>
            <span className="truncate text-xs font-normal">{viewer.email}</span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem render={<Link to="/app/settings" />}>
            <GearSix weight="duotone" />
            {t("settings.title")}
          </DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <Translate weight="duotone" />
              {t("settings.language")}
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuGroup>
                {locales.map((l) => (
                  <DropdownMenuItem
                    key={l}
                    onClick={async () => {
                      await setLocale({ data: { locale: l } })
                      await router.invalidate()
                    }}
                  >
                    {localeNames[l]}
                    {l === locale && <Check weight="bold" className="ml-auto" />}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            onClick={async () => {
              await authClient.signOut()
              await router.invalidate()
              await router.navigate({ to: "/login", search: { next: "/app" } })
            }}
          >
            <SignOut weight="duotone" />
            {t("auth.signOut")}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
