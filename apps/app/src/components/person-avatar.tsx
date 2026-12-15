import type * as React from "react"
import BoringAvatarModule from "boring-avatars"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { displayName, initials, isUnnamed, personHue, type PersonView } from "@/lib/person"
import { cn } from "@/lib/utils"

// Handle ESM/CJS interop safely across Vite dev and Nitro SSR builds.
const BoringAvatar =
  (BoringAvatarModule as unknown as { default?: typeof BoringAvatarModule }).default ?? BoringAvatarModule

// Curated heirloom botanical & archival color palettes tuned for crisp visibility in both light and dark surfaces.
const HEIRLOOM_PALETTES: string[][] = [
  ["#257357", "#539A7A", "#E0B463", "#EFE4CF", "#9E5E42"],
  ["#33685E", "#7CA083", "#D19763", "#F3ECE0", "#7D4E3F"],
  ["#3E6372", "#6995A3", "#DEB063", "#ECE7DF", "#AC5D50"],
  ["#4D684D", "#829E76", "#D9A85F", "#F2ECDC", "#885445"],
  ["#3A625B", "#639087", "#D49B61", "#EFE7D8", "#915366"],
]

function paletteFor(id: string): string[] {
  const hue = personHue(id)
  return HEIRLOOM_PALETTES[hue % HEIRLOOM_PALETTES.length]!
}

export function PersonAvatar({
  person,
  className,
}: {
  person: Pick<PersonView, "id" | "name" | "nicknames" | "deceased">
  className?: string
}) {
  const hue = personHue(person.id)
  const label = displayName(person)
  const unnamed = isUnnamed(person)

  return (
    <Avatar
      className={cn(
        "size-9 overflow-hidden text-sm shadow-2xs ring-1 ring-black/10 dark:ring-white/18",
        person.deceased && "grayscale brightness-105 contrast-95 opacity-85 dark:opacity-90",
        className,
      )}
    >
      {!unnamed ? (
        <span
          aria-hidden="true"
          className="flex size-full items-center justify-center overflow-hidden rounded-full [&>svg]:size-full [&>svg]:shrink-0"
        >
          <BoringAvatar
            size={64}
            name={`${person.id}:${label ?? ""}`}
            variant="beam"
            colors={paletteFor(person.id)}
          />
        </span>
      ) : (
        <AvatarFallback
          style={{ "--hue": hue } as React.CSSProperties}
          className="person-tint text-[length:inherit] font-semibold"
        >
          {label ? initials(label) : "?"}
        </AvatarFallback>
      )}
    </Avatar>
  )
}
