import { useMemo } from "react"
import NumberFlow from "@number-flow/react"
import { motion } from "motion/react"
import { CalendarBlank, Heart, Sparkle, TreeStructure, UsersThree } from "@phosphor-icons/react/ssr"
import { PersonAvatar } from "@/components/person-avatar"
import { usePersonName } from "@/components/person-name"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useT } from "@/i18n/context"
import { childIds, parentIds } from "@/lib/family"
import { parsePartialDate } from "@/lib/partial-date"
import { lifespan, type PersonView } from "@/lib/person"
import type { Family } from "./family"

function generationDepthCount(family: Family): number {
  const depth = new Map<string, number>()
  const roots = family.people.filter((p) => parentIds(family.index, p.id).length === 0)
  const queue = roots.map((r) => {
    depth.set(r.id, 1)
    return r.id
  })
  while (queue.length > 0) {
    const id = queue.shift()!
    const d = depth.get(id)!
    for (const c of childIds(family.index, id)) {
      if ((depth.get(c) ?? 0) < d + 1) {
        depth.set(c, d + 1)
        queue.push(c)
      }
    }
  }
  return Math.max(1, ...depth.values(), 0)
}

export function FamilyInsights({
  family,
  onSelectPerson,
}: {
  family: Family
  onSelectPerson: (id: string) => void
}) {
  const { t } = useT()
  const nameOf = usePersonName()

  const stats = useMemo(() => {
    const total = family.people.length
    const generations = generationDepthCount(family)
    const marriages = family.partnerships.length
    const deceased = family.people.filter((p) => p.deceased).length
    const living = total - deceased

    const decadeMap = new Map<number, number>()
    let unknownYear = 0
    let eldest: { person: PersonView; year: number } | null = null
    let youngest: { person: PersonView; year: number } | null = null

    for (const p of family.people) {
      const parsed = parsePartialDate(p.birthDate)
      if (!parsed) {
        unknownYear++
        continue
      }
      const decade = Math.floor(parsed.year / 10) * 10
      decadeMap.set(decade, (decadeMap.get(decade) ?? 0) + 1)
      if (!eldest || parsed.year < eldest.year) eldest = { person: p, year: parsed.year }
      if (!youngest || parsed.year > youngest.year) youngest = { person: p, year: parsed.year }
    }

    const decades = [...decadeMap.entries()].sort(([a], [b]) => a - b)
    const maxDecadeCount = Math.max(1, ...decades.map(([, c]) => c))

    return { total, generations, marriages, living, deceased, decades, unknownYear, maxDecadeCount, eldest, youngest }
  }, [family])

  return (
    <div className="heirloom-mesh mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 pt-6 pb-28 sm:px-6">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-xl font-semibold sm:text-2xl">{t("insights.title")}</h2>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="border-border/80 bg-card/95">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">{t("insights.totalPeople")}</span>
              <UsersThree weight="duotone" className="size-4 text-brand-ink" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="font-heading text-3xl font-semibold tabular-nums">
              <NumberFlow value={stats.total} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/80 bg-card/95">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">{t("insights.generations")}</span>
              <TreeStructure weight="duotone" className="size-4 text-brand-ink" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="font-heading text-3xl font-semibold tabular-nums">
              <NumberFlow value={stats.generations} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/80 bg-card/95">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">{t("insights.marriages")}</span>
              <Heart weight="duotone" className="size-4 text-rose" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="font-heading text-3xl font-semibold tabular-nums">
              <NumberFlow value={stats.marriages} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/80 bg-card/95">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">
                {t("insights.living")} / {t("insights.deceased")}
              </span>
              <Sparkle weight="duotone" className="size-4 text-gold-foreground dark:text-gold" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-1.5 font-heading text-3xl font-semibold tabular-nums">
              <NumberFlow value={stats.living} />
              <span className="text-lg text-muted-foreground">/</span>
              <span className="text-xl text-muted-foreground">
                <NumberFlow value={stats.deceased} />
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <Card className="border-border/80 bg-card/95">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-heading text-base">
              <CalendarBlank weight="duotone" className="size-4 text-brand-ink" />
              {t("insights.decades")}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {stats.decades.map(([decade, count]) => (
              <div key={decade} className="grid grid-cols-[4.5rem_1fr_2.5rem] items-center gap-3 text-xs">
                <span className="font-mono font-medium text-muted-foreground tabular-nums">{decade}s</span>
                <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.round((count / stats.maxDecadeCount) * 100)}%` }}
                    transition={{ type: "spring", stiffness: 280, damping: 28 }}
                    className="h-full rounded-full bg-brand-ink"
                  />
                </div>
                <span className="text-right font-mono font-semibold tabular-nums">{count}</span>
              </div>
            ))}
            {stats.unknownYear > 0 && (
              <div className="mt-1 flex items-center justify-between border-t border-border/60 pt-2 text-xs text-muted-foreground">
                <span>{t("insights.decadeUnknown")}</span>
                <span className="font-mono tabular-nums">{stats.unknownYear}</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/80 bg-card/95">
          <CardHeader>
            <CardTitle className="font-heading text-base">{t("insights.branches")}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {stats.eldest && (
              <button
                type="button"
                onClick={() => onSelectPerson(stats.eldest!.person.id)}
                className="flex items-center gap-3 rounded-xl border border-border/75 bg-background/70 p-3 text-left transition-colors hover:border-primary/40 hover:bg-background"
              >
                <PersonAvatar person={stats.eldest.person} className="size-10 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-medium text-brand-ink">{t("insights.eldest")}</div>
                  <div className="truncate font-medium">{nameOf(stats.eldest.person)}</div>
                  <div className="font-mono text-xs text-muted-foreground tabular-nums">
                    {lifespan(stats.eldest.person)}
                  </div>
                </div>
              </button>
            )}
            {stats.youngest && (
              <button
                type="button"
                onClick={() => onSelectPerson(stats.youngest!.person.id)}
                className="flex items-center gap-3 rounded-xl border border-border/75 bg-background/70 p-3 text-left transition-colors hover:border-primary/40 hover:bg-background"
              >
                <PersonAvatar person={stats.youngest.person} className="size-10 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-medium text-gold-foreground dark:text-gold">{t("insights.youngest")}</div>
                  <div className="truncate font-medium">{nameOf(stats.youngest.person)}</div>
                  <div className="font-mono text-xs text-muted-foreground tabular-nums">
                    {lifespan(stats.youngest.person)}
                  </div>
                </div>
              </button>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
