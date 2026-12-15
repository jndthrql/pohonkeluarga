import NumberFlow from "@number-flow/react"
import { motion } from "motion/react"
import { ArrowRight, ArrowsLeftRight, X } from "@phosphor-icons/react/ssr"
import { PersonAvatar } from "@/components/person-avatar"
import { usePersonName } from "@/components/person-name"
import { AvatarGroup } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useT } from "@/i18n/context"
import { kinshipKey, type Kin } from "@/lib/kinship"
import { kinshipBadgeClass } from "@/lib/kinship-badge"
import { cn } from "@/lib/utils"
import type { PersonView } from "@/lib/person"
import type { Family } from "./family"
import { PersonPicker } from "./person-picker"

export function ConnectionBar({
  from,
  to,
  kin,
  stepsCount,
  onSwap,
  onClose,
}: {
  from: PersonView
  to: PersonView
  kin: Kin | null
  stepsCount?: number
  onSwap: () => void
  onClose: () => void
}) {
  const { t } = useT()
  const nameOf = usePersonName()
  return (
    <motion.div
      initial={{ opacity: 0, y: -10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 380, damping: 28 }}
      className="max-w-[min(100%,32rem)]"
    >
      <Item
        variant="outline"
        size="xs"
        className="w-auto min-w-0 flex-nowrap rounded-2xl border-brand-ink/35 bg-card/95 py-2 pr-2 shadow-lg backdrop-blur-md dark:bg-card-elevated/95 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_12px_32px_-8px_rgba(0,0,0,0.85)]"
      >
        <ItemMedia>
          <AvatarGroup className="*:data-[slot=avatar]:ring-card">
            <PersonAvatar person={from} className="size-8 text-[10px]" />
            <PersonAvatar person={to} className="size-8 text-[10px]" />
          </AvatarGroup>
        </ItemMedia>
        <ItemContent className="min-w-0 gap-0.5">
          <ItemTitle className="w-auto min-w-0 gap-1.5 text-[13px]">
            <span className="truncate font-semibold">{nameOf(from)}</span>
            <ArrowRight aria-hidden weight="bold" className="size-3.5 shrink-0 text-brand-ink" />
            <span className="sr-only">to</span>
            <span className="truncate font-semibold">{nameOf(to)}</span>
          </ItemTitle>
          <ItemDescription className="flex items-center gap-1.5 line-clamp-1">
            <Badge variant="outline" className={cn("h-4 px-1.5 text-[10px]", kinshipBadgeClass(kin))}>
              {kin ? t(kinshipKey(kin, to.gender)) : t("tree.notConnected")}
            </Badge>
            {typeof stepsCount === "number" && stepsCount > 0 && (
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground tabular-nums">
                <NumberFlow value={stepsCount} />
                <span>· {t("tree.stepsCount", { count: stepsCount }).replace(/^\d+\s*/, "")}</span>
              </span>
            )}
          </ItemDescription>
        </ItemContent>
        <ItemActions className="gap-0.5">
          <Tooltip>
            <TooltipTrigger render={<Button variant="ghost" size="icon-sm" aria-label={t("tree.swap")} onClick={onSwap} />}>
              <ArrowsLeftRight weight="duotone" className="size-4" />
            </TooltipTrigger>
            <TooltipContent>{t("tree.swap")}</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={<Button variant="ghost" size="icon-sm" aria-label={t("tree.closeConnection")} onClick={onClose} />}
            >
              <X weight="bold" className="size-4" />
            </TooltipTrigger>
            <TooltipContent>{t("tree.closeConnection")}</TooltipContent>
          </Tooltip>
        </ItemActions>
      </Item>
    </motion.div>
  )
}

export function ConnectionPicker({
  family,
  focusId,
  picker,
  onOpenChange,
  onPick,
}: {
  family: Family
  focusId: string
  picker: { open: boolean; session: number }
  onOpenChange: (open: boolean) => void
  onPick: (id: string) => void
}) {
  const { t } = useT()
  const nameOf = usePersonName()
  const focus = family.byId.get(focusId)
  return (
    <PersonPicker
      family={family}
      open={picker.open}
      onOpenChange={onOpenChange}
      session={picker.session}
      title={t("tree.connectionTo")}
      description={t("tree.connectionHint", { name: focus ? nameOf(focus) : "" })}
      exclude={focusId}
      onPick={onPick}
    />
  )
}
