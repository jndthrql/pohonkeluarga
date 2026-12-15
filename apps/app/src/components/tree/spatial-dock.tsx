import { motion } from "motion/react"
import { ChartPieSlice, ListBullets, MapTrifold } from "@phosphor-icons/react/ssr"
import { useT } from "@/i18n/context"
import { cn } from "@/lib/utils"

export type TreeLens = "canvas" | "directory" | "insights"

const ITEMS: { id: TreeLens; labelKey: "lens.canvas" | "lens.directory" | "lens.insights"; Icon: typeof MapTrifold }[] = [
  { id: "canvas", labelKey: "lens.canvas", Icon: MapTrifold },
  { id: "directory", labelKey: "lens.directory", Icon: ListBullets },
  { id: "insights", labelKey: "lens.insights", Icon: ChartPieSlice },
]

export function SpatialDock({
  lens,
  onChange,
  layoutId = "spatial-dock-pill",
}: {
  lens: TreeLens
  onChange: (next: TreeLens) => void
  layoutId?: string
}) {
  const { t } = useT()
  return (
    <nav
      aria-label="Tree workspace lens"
      className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-border bg-card/92 p-1 shadow-lg shadow-foreground/[0.06] backdrop-blur-md dark:bg-card-elevated/92 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_12px_32px_-8px_rgba(0,0,0,0.85)]"
    >
      {ITEMS.map(({ id, labelKey, Icon }) => {
        const active = lens === id
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            aria-pressed={active}
            className={cn(
              "relative flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
              active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: "spring", stiffness: 450, damping: 34 }}
                className="absolute inset-0 rounded-full bg-primary shadow-xs dark:bg-[linear-gradient(180deg,#19946B_0%,#127554_100%)]"
              />
            )}
            <Icon weight={active ? "fill" : "duotone"} className="relative z-10 size-4 shrink-0" />
            <span className="relative z-10 hidden sm:inline">{t(labelKey)}</span>
          </button>
        )
      })}
    </nav>
  )
}
