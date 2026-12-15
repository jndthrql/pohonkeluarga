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
    return "border-emerald-600/25 bg-emerald-500/12 text-emerald-800 dark:border-[#5AD1B2]/32 dark:bg-[#5AD1B2]/12 dark:text-[#86E6CC]"
  }
  if (ANCESTORS.has(kin)) {
    return "border-amber-600/25 bg-amber-500/12 text-amber-900 dark:border-[#F5B841]/30 dark:bg-[#F5B841]/11 dark:text-[#FCD685]"
  }
  if (MARRIAGE_AND_INLAWS.has(kin)) {
    return "border-rose-600/22 bg-rose-500/10 text-rose-900 dark:border-[#F4729A]/30 dark:bg-[#F4729A]/11 dark:text-[#FBA6C1]"
  }
  if (DESCENDANTS.has(kin)) {
    return "border-teal-600/22 bg-teal-500/10 text-teal-900 dark:border-[#38BDF8]/30 dark:bg-[#38BDF8]/11 dark:text-[#8AD8FC]"
  }
  return "border-sky-600/22 bg-sky-500/10 text-sky-900 dark:border-[#818CF8]/30 dark:bg-[#818CF8]/12 dark:text-[#B4BEFF]"
}
