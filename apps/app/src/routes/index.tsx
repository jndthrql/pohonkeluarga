import { useMemo, useState } from "react"
import { Link, createFileRoute, useRouter } from "@tanstack/react-router"
import NumberFlow from "@number-flow/react"
import { motion } from "motion/react"
import { ArrowRight, GitBranch, LockKey, QrCode, ShieldCheck, Sparkle, TreeStructure, UsersThree } from "@phosphor-icons/react/ssr"
import { BrandMark } from "@/components/brand-mark"
import { PersonAvatar } from "@/components/person-avatar"
import { ThemeToggle } from "@/components/theme-toggle"
import { buildFamily } from "@/components/tree/family"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getPortalStatus } from "@/functions/trees"
import { useT } from "@/i18n/context"
import { setLocale } from "@/i18n/locale"
import { demoLinks, demoPartnerships, demoPeople } from "@/lib/demo-family"
import { kinshipFrom, kinshipKey } from "@/lib/kinship"
import { kinshipBadgeClass } from "@/lib/kinship-badge"
import { lifespan, type PersonView } from "@/lib/person"
import { cn } from "@/lib/utils"

export const Route = createFileRoute("/")({
  loader: () => getPortalStatus(),
  component: PortalHomePage,
})

const PREVIEW_SEATS = ["budi", "sari", "kirana", "fatimah"] as const
const PREVIEW_CAST = ["rahman", "hasan", "fatimah", "wahyu", "budi", "sari", "rina", "fajar", "aditya", "kirana"] as const

function PortalHomePage() {
  const { viewer, bootstrapOpen } = Route.useLoaderData()
  const { t, locale } = useT()
  const router = useRouter()
  const [seatId, setSeatId] = useState<(typeof PREVIEW_SEATS)[number]>("budi")

  const family = useMemo(
    () => buildFamily(demoPeople as PersonView[], demoLinks, demoPartnerships),
    [],
  )
  const kin = useMemo(() => kinshipFrom(family.index, family.people, seatId), [family, seatId])
  const activeSeat = family.byId.get(seatId)!
  const cards = useMemo(
    () => PREVIEW_CAST.map((id) => family.byId.get(id)!).filter(Boolean),
    [family],
  )

  async function toggleLocale() {
    const next = locale === "id" ? "en" : "id"
    await setLocale({ data: { locale: next } })
    await router.invalidate()
  }

  return (
    <div className="heirloom-mesh min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <BrandMark className="size-7" />
            <span className="font-heading text-base font-semibold tracking-tight">{t("meta.app")}</span>
          </Link>
          <div className="flex items-center gap-1.5">
            <Button variant="ghost" size="sm" onClick={() => void toggleLocale()} className="font-mono text-xs uppercase">
              {locale === "id" ? "ID" : "EN"}
            </Button>
            <ThemeToggle />
            {viewer ? (
              <Button size="sm" render={<Link to="/app" />}>
                {t("portal.ctaOpen")}
                <ArrowRight weight="bold" data-icon="inline-end" />
              </Button>
            ) : bootstrapOpen ? (
              <Button size="sm" render={<Link to="/signup" search={{ next: "/app" }} />}>
                {t("portal.ctaBootstrap")}
                <ArrowRight weight="bold" data-icon="inline-end" />
              </Button>
            ) : (
              <Button size="sm" render={<Link to="/login" search={{ next: "/app" }} />}>
                <LockKey weight="duotone" data-icon="inline-start" />
                {t("portal.ctaLogin")}
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-12 px-4 py-10 sm:px-6 sm:py-16">
        <section className="grid items-center gap-10 lg:grid-cols-[1.05fr_1.15fr]">
          <div className="flex flex-col items-start gap-5">
            <Badge variant="outline" className="gap-1.5 border-primary/35 bg-primary/10 px-3 py-1 text-brand-ink dark:border-white/12 dark:bg-white/[0.04]">
              <ShieldCheck weight="duotone" className="size-3.5" />
              {t("portal.badge")}
            </Badge>
            <h1 className="font-heading text-3xl leading-[1.12] font-semibold tracking-tight text-balance sm:text-5xl">
              {t("portal.title")}
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {t("portal.subtitle")}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {viewer ? (
                <Button size="lg" render={<Link to="/app" />}>
                  <TreeStructure weight="duotone" data-icon="inline-start" />
                  {t("portal.ctaOpen")}
                </Button>
              ) : bootstrapOpen ? (
                <>
                  <Button size="lg" render={<Link to="/signup" search={{ next: "/app" }} />}>
                    <Sparkle weight="duotone" data-icon="inline-start" />
                    {t("portal.ctaBootstrap")}
                  </Button>
                  <Button size="lg" variant="outline" render={<Link to="/login" search={{ next: "/app" }} />}>
                    {t("auth.signIn")}
                  </Button>
                </>
              ) : (
                <Button size="lg" render={<Link to="/login" search={{ next: "/app" }} />}>
                  <LockKey weight="duotone" data-icon="inline-start" />
                  {t("portal.ctaLogin")}
                </Button>
              )}
            </div>
            {!viewer && !bootstrapOpen && (
              <p className="text-xs text-muted-foreground">{t("portal.ctaPrivateNote")}</p>
            )}

            <div className="mt-2 grid w-full max-w-md grid-cols-3 gap-3 border-t border-border/80 pt-5">
              <div>
                <div className="font-heading text-2xl font-semibold tabular-nums text-foreground">
                  <NumberFlow value={demoPeople.length} />
                </div>
                <div className="text-xs text-muted-foreground">{t("portal.statMembers")}</div>
              </div>
              <div>
                <div className="font-heading text-2xl font-semibold tabular-nums text-foreground">
                  <NumberFlow value={5} />
                </div>
                <div className="text-xs text-muted-foreground">{t("portal.statGenerations")}</div>
              </div>
              <div>
                <div className="font-heading text-2xl font-semibold tabular-nums text-foreground">
                  <NumberFlow value={demoPartnerships.length} />
                </div>
                <div className="text-xs text-muted-foreground">{t("portal.statMarriages")}</div>
              </div>
            </div>
          </div>

          <Card className="overflow-hidden border-border bg-card shadow-xl shadow-foreground/[0.04] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_24px_60px_-15px_rgba(0,0,0,0.85)]">
            <CardHeader className="border-b border-border/80 bg-card pb-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardDescription className="text-[11px] font-semibold tracking-wider uppercase text-brand-ink">
                    {t("portal.previewLabel")}
                  </CardDescription>
                  <CardTitle className="mt-0.5 font-heading text-lg">
                    {t("portal.previewFrom")}: <span className="text-brand-ink">{activeSeat.name}</span>
                  </CardTitle>
                </div>
                <div className="flex flex-wrap gap-1 rounded-full border border-border bg-sunken p-1">
                  {PREVIEW_SEATS.map((id) => {
                    const person = family.byId.get(id)!
                    const active = id === seatId
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setSeatId(id)}
                        className={cn(
                          "relative rounded-full px-3 py-1 text-xs font-medium transition-colors",
                          active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId="portal-seat-pill"
                            transition={{ type: "spring", stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-full bg-primary shadow-xs"
                          />
                        )}
                        <span className="relative z-10">{person.nicknames[0] ?? person.name.split(" ")[0]}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{t("portal.seatRole")}</p>
            </CardHeader>
            <CardContent className="tree-dots grid grid-cols-1 gap-2.5 bg-sunken/85 p-4 [background-size:22px_22px] sm:grid-cols-2">
              {cards.map((person) => {
                const k = kin.get(person.id)
                const isSelf = person.id === seatId
                const label = k ? t(kinshipKey(k, person.gender)) : t("kin.relative_u")
                return (
                  <motion.div
                    key={person.id}
                    layout="position"
                    className={cn(
                      "flex items-center gap-2.5 rounded-xl border bg-card-elevated p-2.5 shadow-xs transition-all dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_4px_14px_-2px_rgba(0,0,0,0.55)]",
                      isSelf
                        ? "border-brand-ink/60 ring-2 ring-brand-ink/20 dark:bg-[#141A18] dark:border-brand-ink/55 dark:shadow-[inset_0_1px_0_rgba(90,209,178,0.18),0_0_24px_-8px_rgba(90,209,178,0.22)]"
                        : "border-border hover:border-foreground/20 dark:hover:border-white/18",
                    )}
                  >
                    <PersonAvatar person={person} className="size-9 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13px] font-semibold leading-tight text-foreground">{person.name}</div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                        <span className="font-mono tabular-nums">{lifespan(person)}</span>
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className={cn("shrink-0 text-[11px]", kinshipBadgeClass(k))}
                    >
                      {label}
                    </Badge>
                  </motion.div>
                )
              })}
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <Card className="border-border bg-card shadow-xs">
            <CardHeader>
              <div className="mb-1 inline-flex size-9 items-center justify-center rounded-lg bg-primary/12 text-brand-ink ring-1 ring-primary/20 dark:bg-white/[0.05] dark:ring-white/10">
                <UsersThree weight="duotone" className="size-5" />
              </div>
              <CardTitle className="font-heading text-base">{t("portal.featureKinTitle")}</CardTitle>
              <CardDescription className="text-sm leading-relaxed">{t("portal.featureKinBody")}</CardDescription>
            </CardHeader>
          </Card>
          <Card className="border-border bg-card shadow-xs">
            <CardHeader>
              <div className="mb-1 inline-flex size-9 items-center justify-center rounded-lg bg-gold/15 text-gold-foreground ring-1 ring-gold/25 dark:bg-white/[0.05] dark:text-gold dark:ring-white/10">
                <GitBranch weight="duotone" className="size-5" />
              </div>
              <CardTitle className="font-heading text-base">{t("portal.featurePathTitle")}</CardTitle>
              <CardDescription className="text-sm leading-relaxed">{t("portal.featurePathBody")}</CardDescription>
            </CardHeader>
          </Card>
          <Card className="border-border bg-card shadow-xs">
            <CardHeader>
              <div className="mb-1 inline-flex size-9 items-center justify-center rounded-lg bg-primary/12 text-brand-ink ring-1 ring-primary/20 dark:bg-white/[0.05] dark:ring-white/10">
                <QrCode weight="duotone" className="size-5" />
              </div>
              <CardTitle className="font-heading text-base">{t("portal.featureShareTitle")}</CardTitle>
              <CardDescription className="text-sm leading-relaxed">{t("portal.featureShareBody")}</CardDescription>
            </CardHeader>
          </Card>
        </section>
      </main>
    </div>
  )
}
