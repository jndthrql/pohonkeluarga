import type { Kin } from "./kinship"

const ANCESTORS = new Set<Kin>(["parent", "grandparent", "great_grandparent", "ancestor", "step_parent"])
const MARRIAGE_AND_INLAWS = new Set<Kin>([
  "partner",
  "former_partner",
  "parent_in_law",
  "child_in_law",
  "sibling_in_law",
  "co_parent_in_law",
])
const DESCENDANTS = new Set<Kin>(["child", "grandchild", "great_grandchild", "descendant", "step_child"])

export function kinshipBadgeClass(kin: Kin | null | undefined): string {
  if (!kin) {
    return "border-border/70 bg-secondary/70 text-secondary-foreground"
  }
  if (kin === "self") {
    return "border-emerald-600/25 bg-emerald-500/12 text-emerald-800 dark:border-emerald-400/40 dark:bg-emerald-400/16 dark:text-emerald-200"
  }
  if (ANCESTORS.has(kin)) {
    return "border-amber-600/25 bg-amber-500/12 text-amber-900 dark:border-amber-400/35 dark:bg-amber-400/14 dark:text-amber-200"
  }
  if (MARRIAGE_AND_INLAWS.has(kin)) {
    return "border-rose-600/22 bg-rose-500/10 text-rose-900 dark:border-rose-400/35 dark:bg-rose-400/14 dark:text-rose-200"
  }
  if (DESCENDANTS.has(kin)) {
    return "border-teal-600/22 bg-teal-500/10 text-teal-900 dark:border-teal-400/35 dark:bg-teal-400/14 dark:text-teal-200"
  }
  return "border-sky-600/22 bg-sky-500/10 text-sky-900 dark:border-sky-400/32 dark:bg-sky-400/14 dark:text-sky-200"
}
