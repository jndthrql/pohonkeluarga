import { useMemo, useState } from "react"
import NumberFlow from "@number-flow/react"
import { Crosshair, GitBranch, MagnifyingGlass, UserCircle } from "@phosphor-icons/react/ssr"
import { PersonAvatar } from "@/components/person-avatar"
import { usePersonName } from "@/components/person-name"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { useT } from "@/i18n/context"
import { eldestFirstIds } from "@/lib/age"
import { childIds, parentIds, partnerIds } from "@/lib/family"
import { kinshipFrom, kinshipKey } from "@/lib/kinship"
import { kinshipBadgeClass } from "@/lib/kinship-badge"
import { cardNickname, isUnnamed, lifespan, type PersonView } from "@/lib/person"
import { cn } from "@/lib/utils"
import type { Family } from "./family"

// Assigns a topological generation level (0 = eldest recorded roots) so the
// whole family reads coherently even across branches.
function computeGenerationTiers(family: Family): Map<string, number> {
  const depth = new Map<string, number>()
  const roots = family.people.filter((p) => parentIds(family.index, p.id).length === 0)
  const queue: string[] = []
  for (const r of roots) {
    depth.set(r.id, 0)
    queue.push(r.id)
  }
  while (queue.length > 0) {
    const id = queue.shift()!
    const d = depth.get(id)!
    for (const cid of childIds(family.index, id)) {
      const next = d + 1
      if ((depth.get(cid) ?? -1) < next) {
        depth.set(cid, next)
        queue.push(cid)
      }
    }
  }
  // Align partners who had no parent chain of their own.
  for (let pass = 0; pass < 3; pass++) {
    for (const p of family.people) {
      if (depth.has(p.id)) continue
      const partnerDepth = partnerIds(family.index, p.id)
        .map((pid) => depth.get(pid))
        .find((v) => v !== undefined)
      if (partnerDepth !== undefined) depth.set(p.id, partnerDepth)
    }
  }
  for (const p of family.people) {
    if (!depth.has(p.id)) depth.set(p.id, 0)
  }
  return depth
}

export function GenerationDirectory({
  family,
  focusId,
  onSelect,
  onFocus,
  onConnect,
}: {
  family: Family
  focusId: string | null
  onSelect: (id: string) => void
  onFocus: (id: string) => void
  onConnect: (id: string) => void
}) {
  const { t } = useT()
  const nameOf = usePersonName()
  const [query, setQuery] = useState("")

  const kin = useMemo(
    () => (focusId ? kinshipFrom(family.index, family.people, focusId) : new Map()),
    [family, focusId],
  )
  const tiers = useMemo(() => computeGenerationTiers(family), [family])

  const grouped = useMemo(() => {
    const q = query.trim().toLocaleLowerCase()
    const filtered = family.people.filter((p) => {
      if (!q) return true
      const hay = [p.name, ...p.nicknames, p.birthPlace ?? ""].join(" ").toLocaleLowerCase()
      return hay.includes(q)
    })
    const buckets = new Map<number, PersonView[]>()
    for (const p of filtered) {
      const g = tiers.get(p.id) ?? 0
      const list = buckets.get(g) ?? []
      list.push(p)
      buckets.set(g, list)
    }
    return [...buckets.entries()]
      .sort(([a], [b]) => a - b)
      .map(([gen, members]) => {
        const orderedIds = eldestFirstIds(
          family.index,
          members.map((m) => m.id),
          family.byId,
        )
        return {
          gen,
          members: orderedIds.map((id) => family.byId.get(id)!).filter(Boolean),
        }
      })
  }, [family, query, tiers])

  return (
    <div className="heirloom-mesh mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 pt-6 pb-28 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-xl font-semibold sm:text-2xl">{t("lens.directory")}</h2>
        </div>
        <InputGroup className="w-full bg-card sm:max-w-xs dark:bg-sunken">
          <InputGroupAddon>
            <MagnifyingGlass weight="duotone" className="size-4 text-muted-foreground" />
          </InputGroupAddon>
          <InputGroupInput
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("directory.searchPlaceholder")}
            aria-label={t("directory.searchPlaceholder")}
          />
        </InputGroup>
      </div>

      {grouped.length === 0 ? (
        <Empty className="rounded-2xl border border-dashed border-border/80 bg-card/60 py-14">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <MagnifyingGlass weight="duotone" />
            </EmptyMedia>
            <EmptyTitle>{t("directory.empty")}</EmptyTitle>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="flex flex-col gap-8">
          {grouped.map(({ gen, members }) => (
            <section key={gen} className="flex flex-col gap-3">
              <div className="flex items-center justify-between border-b border-border/75 pb-2">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-xs font-medium text-brand-ink">
                    G.{String(gen + 1).padStart(2, "0")}
                  </span>
                  <h3 className="font-heading text-lg font-semibold">{t("tree.generation", { n: gen + 1 })}</h3>
                </div>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  <NumberFlow value={members.length} />
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {members.map((person) => {
                  const isFocus = person.id === focusId
                  const k = kin.get(person.id)
                  const kinLabel = k && k !== "self" ? t(kinshipKey(k, person.gender)) : null
                  const nick = cardNickname(person)
                  const years = lifespan(person)
                  return (
                    <div
                      key={person.id}
                      className={cn(
                        "flex flex-col justify-between gap-3 rounded-2xl border bg-card p-3.5 shadow-xs transition-all hover:border-brand-ink/40 hover:shadow-sm dark:bg-card-elevated dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_8px_24px_-8px_rgba(0,0,0,0.6)]",
                        isFocus ? "border-brand-ink/70 ring-2 ring-brand-ink/25" : "border-border",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => onSelect(person.id)}
                        className="flex items-start gap-3 text-left outline-none"
                      >
                        <PersonAvatar person={person} className="size-11 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <span
                              className={cn(
                                "truncate text-sm font-semibold leading-snug",
                                isUnnamed(person) && "font-normal text-muted-foreground",
                              )}
                            >
                              {nameOf(person)}
                            </span>
                            {kinLabel && (
                              <Badge variant="outline" className={cn("shrink-0 text-[10px]", kinshipBadgeClass(k))}>
                                {kinLabel}
                              </Badge>
                            )}
                          </div>
                          {nick && <div className="truncate text-xs text-muted-foreground">“{nick}”</div>}
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                            {years && <span className="font-mono tabular-nums">{years}</span>}
                            {person.birthPlace && (
                              <span className="truncate">{person.birthPlace}</span>
                            )}
                            {!years && !person.birthPlace && (
                              <span className="italic opacity-75">{t("directory.unknownPlace")}</span>
                            )}
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5 border-t border-border/60 pt-2.5">
                        <Button variant="ghost" size="xs" onClick={() => onSelect(person.id)}>
                          <UserCircle weight="duotone" data-icon="inline-start" />
                          {t("directory.details")}
                        </Button>
                        {!isFocus && (
                          <>
                            <Button variant="ghost" size="xs" onClick={() => onFocus(person.id)}>
                              <Crosshair weight="duotone" data-icon="inline-start" />
                              {t("directory.setFocus")}
                            </Button>
                            <Button variant="ghost" size="xs" onClick={() => onConnect(person.id)}>
                              <GitBranch weight="duotone" data-icon="inline-start" />
                              {t("directory.showPath")}
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
