import type * as React from "react"
import BoringAvatarModule from "boring-avatars"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { displayName, initials, isUnnamed, personHue, type PersonView } from "@/lib/person"
import { cn } from "@/lib/utils"

// Handle ESM/CJS interop safely across Vite dev and Nitro SSR builds.
const BoringAvatar =
  (BoringAvatarModule as unknown as { default?: typeof BoringAvatarModule }).default ?? BoringAvatarModule

// Curated heirloom botanical & archival color palettes keyed off personHue.
const HEIRLOOM_PALETTES: string[][] = [
  ["#1e5c45", "#4c8b6f", "#d7a959", "#e9dec9", "#8c5138"],
  ["#29524a", "#718f76", "#c68b59", "#efe8d8", "#5b372c"],
  ["#334e58", "#5b828e", "#d4a359", "#eae5dc", "#9b5044"],
  ["#3d4f3d", "#748c69", "#cf9d54", "#f0e9d8", "#6f4135"],
  ["#2c4944", "#567d75", "#c88d55", "#ece4d4", "#7b4355"],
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
        "size-9 overflow-hidden text-sm ring-1 ring-border/70",
        person.deceased && "grayscale contrast-95 opacity-80",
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
