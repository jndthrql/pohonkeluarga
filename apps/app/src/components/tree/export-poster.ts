import { domToPng } from "modern-screenshot"

export function slugifyFilename(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "keluarga"
  )
}

export async function exportElementAsPng(element: HTMLElement, fileBaseName: string): Promise<void> {
  const bg = getComputedStyle(document.documentElement).getPropertyValue("--background").trim() || "#f6f4ee"
  const dataUrl = await domToPng(element, {
    scale: 2,
    backgroundColor: bg,
    filter: (node) => !(node instanceof Element && node.hasAttribute("data-export-ignore")),
  })
  const link = document.createElement("a")
  link.download = `${slugifyFilename(fileBaseName)}.png`
  link.href = dataUrl
  link.click()
}
