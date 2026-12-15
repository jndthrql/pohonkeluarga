import { useRef, useState } from "react"
import { QRCodeSVG } from "qrcode.react"
import { Check, Copy, DownloadSimple, QrCode } from "@phosphor-icons/react/ssr"
import { BrandMark } from "@/components/brand-mark"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import { useT } from "@/i18n/context"
import { exportElementAsPng } from "./export-poster"

export function QrShareCard({
  url,
  treeName,
}: {
  url: string
  treeName: string
}) {
  const { t } = useT()
  const cardRef = useRef<HTMLDivElement>(null)
  const [copied, setCopied] = useState(false)
  const [downloading, setDownloading] = useState(false)

  async function downloadCard() {
    if (!cardRef.current) return
    setDownloading(true)
    try {
      await exportElementAsPng(cardRef.current, `qr-${treeName}`)
      toast.success(t("qr.downloaded"))
    } catch {
      toast.error(t("errors.generic"))
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        ref={cardRef}
        className="flex flex-col items-center gap-3 rounded-2xl border border-border/80 bg-[#fcfaf4] p-6 text-center text-[#1d1c19] shadow-xs"
      >
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#1e5c45]">
          <BrandMark className="size-5 text-[#1e5c45]" />
          <span>{t("meta.app")}</span>
        </div>
        <h3 className="font-heading text-lg font-semibold leading-tight text-[#1d1c19]">{treeName}</h3>
        <div className="rounded-xl border border-[#1d1c19]/10 bg-white p-3 shadow-xs">
          <QRCodeSVG value={url} size={184} level="M" bgColor="#ffffff" fgColor="#163b2d" />
        </div>
        <p className="max-w-xs text-xs leading-relaxed text-[#5c5850]">{t("qr.subtitle")}</p>
      </div>

      <InputGroup>
        <InputGroupInput readOnly value={url} onFocus={(e) => e.currentTarget.select()} className="font-mono text-xs" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            aria-label={t("qr.copyUrl")}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(url)
                setCopied(true)
                window.setTimeout(() => setCopied(false), 1500)
              } catch {
                toast.error(t("errors.generic"))
              }
            }}
          >
            {copied ? <Check weight="bold" /> : <Copy weight="duotone" />}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>

      <Button variant="outline" onClick={() => void downloadCard()} disabled={downloading} className="w-full">
        {downloading ? <Spinner data-icon="inline-start" /> : <DownloadSimple weight="duotone" data-icon="inline-start" />}
        {t("qr.downloadPng")}
      </Button>
    </div>
  )
}

export function QrShareDialog({
  open,
  onOpenChange,
  url,
  treeName,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  url: string | null
  treeName: string
}) {
  const { t } = useT()
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-heading text-lg">
            <QrCode weight="duotone" className="size-5 text-brand-ink" />
            {t("qr.title")}
          </DialogTitle>
          <DialogDescription>{t("shareLinks.ready")}</DialogDescription>
        </DialogHeader>
        {url && <QrShareCard url={url} treeName={treeName} />}
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            {t("common.done")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
