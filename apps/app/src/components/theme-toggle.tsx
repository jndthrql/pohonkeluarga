import { useEffect, useState } from "react"
import { Desktop, MoonStars, SunDim } from "@phosphor-icons/react/ssr"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useT } from "@/i18n/context"
import { cn } from "@/lib/utils"

export type ThemeChoice = "light" | "dark" | "system"
const STORAGE_KEY = "fam-theme"

function applyTheme(choice: ThemeChoice) {
  if (typeof document === "undefined") return
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches
  const dark = choice === "dark" || (choice === "system" && prefersDark)
  document.documentElement.classList.toggle("dark", dark)
  document.documentElement.style.colorScheme = dark ? "dark" : "light"
}

export function ThemeToggle({ className }: { className?: string }) {
  const { t } = useT()
  const [choice, setChoice] = useState<ThemeChoice>("system")

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved === "light" || saved === "dark" || saved === "system") {
        setChoice(saved)
        applyTheme(saved)
      }
    } catch {
      // Ignore private browsing storage restrictions.
    }
    const mq = window.matchMedia("(prefers-color-scheme: dark)")
    const onChange = () => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY)
        if (!saved || saved === "system") applyTheme("system")
      } catch {
        applyTheme("system")
      }
    }
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])

  function pick(next: ThemeChoice) {
    setChoice(next)
    applyTheme(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Keep for current session only.
    }
  }

  const ActiveIcon = choice === "dark" ? MoonStars : choice === "light" ? SunDim : Desktop

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("theme.label")}
            className={cn("rounded-full text-muted-foreground hover:text-foreground", className)}
          />
        }
      >
        <ActiveIcon weight="duotone" className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-40">
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => pick("light")}>
            <SunDim weight="duotone" className="size-4" />
            <span>{t("theme.light")}</span>
            {choice === "light" && <span className="ml-auto size-1.5 rounded-full bg-primary" />}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => pick("dark")}>
            <MoonStars weight="duotone" className="size-4" />
            <span>{t("theme.dark")}</span>
            {choice === "dark" && <span className="ml-auto size-1.5 rounded-full bg-primary" />}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => pick("system")}>
            <Desktop weight="duotone" className="size-4" />
            <span>{t("theme.system")}</span>
            {choice === "system" && <span className="ml-auto size-1.5 rounded-full bg-primary" />}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
