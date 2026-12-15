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
    return "border-emerald-600/25 bg-emerald-500/12 text-emerald-800 dark:border-[#84BE9D]/38 dark:bg-[#84BE9D]/15 dark:text-[#BCE3CC]"
  }
  if (ANCESTORS.has(kin)) {
    return "border-amber-600/25 bg-amber-500/12 text-amber-900 dark:border-[#E4B972]/34 dark:bg-[#E4B972]/13 dark:text-[#F2D5A3]"
  }
  if (MARRIAGE_AND_INLAWS.has(kin)) {
    return "border-rose-600/22 bg-rose-500/10 text-rose-900 dark:border-[#DF8E98]/34 dark:bg-[#DF8E98]/13 dark:text-[#F3BCC3]"
  }
  if (DESCENDANTS.has(kin)) {
    return "border-teal-600/22 bg-teal-500/10 text-teal-900 dark:border-[#7CB8B2]/34 dark:bg-[#7CB8B2]/13 dark:text-[#B2DFDA]"
  }
  return "border-sky-600/22 bg-sky-500/10 text-sky-900 dark:border-[#94B0CE]/32 dark:bg-[#94B0CE]/13 dark:text-[#C5D8EC]"
}
