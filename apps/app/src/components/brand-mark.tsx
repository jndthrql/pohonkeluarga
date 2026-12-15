import { cn } from "@/lib/utils"

// Heirloom crest mark: one ancestor crown branching smoothly into three
// descending leaves, echoing the family lineage tree.
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={cn("size-6 text-brand-ink", className)}>
      <path
        d="M12 7.5C12 12.8 6.5 11.8 6.5 17.5M12 7.5C12 12.8 17.5 11.8 17.5 17.5M12 7.5V18"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <circle cx="12" cy="5" r="2.8" fill="var(--color-gold, currentColor)" />
      <circle cx="6.5" cy="19" r="2.2" fill="currentColor" fillOpacity="0.6" />
      <circle cx="12" cy="19.5" r="1.9" fill="currentColor" fillOpacity="0.85" />
      <circle cx="17.5" cy="19" r="2.2" fill="currentColor" fillOpacity="0.6" />
    </svg>
  )
}
