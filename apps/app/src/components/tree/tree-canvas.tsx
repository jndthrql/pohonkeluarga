import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import NumberFlow from "@number-flow/react"
import {
  Background,
  BackgroundVariant,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  ViewportPortal,
  useReactFlow,
  useViewport,
  type Node,
  type NodeProps,
  type Viewport,
} from "@xyflow/react"
import { ArrowsOutSimple, Crosshair, DownloadSimple, Heart, MapPinArea, Minus, Plus } from "@phosphor-icons/react/ssr"
import { PersonAvatar } from "@/components/person-avatar"
import { usePersonName } from "@/components/person-name"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { toast } from "@/components/ui/toast"
import { useT } from "@/i18n/context"
import { connectionPath, kinshipFrom, kinshipKey, type Connection, type Kin } from "@/lib/kinship"
import { kinshipBadgeClass } from "@/lib/kinship-badge"
import { cardNickname, isUnnamed, lifespan, type PersonView } from "@/lib/person"
import { MAX_ZOOM, MIN_ZOOM, cameraFromView, sameCamera, viewFromCamera, type Camera } from "@/lib/tree-camera"
import type { TreeView } from "@/lib/tree-view"
import { cn } from "@/lib/utils"
import { exportElementAsPng } from "./export-poster"
import type { Family } from "./family"
import { CARD_H, CARD_W, ROW_GAP, layoutBothSides, layoutConnection, layoutTree, type SidesToJoin } from "./layout"

type PersonNodeData = {
  person: PersonView
  isFocus: boolean
  isOtherEnd: boolean
  isSelected: boolean
  inActiveChain: boolean
  dimmed: boolean
  kinKind: Kin | null
  kinLabel: string | null
  nickname: string | null
  years: string
  action?: ReactNode
  onPress: (id: string) => void
  onHover: (id: string | null) => void
}

type GenerationNodeData = {
  genNumber: number
  label: string
}

type FlowPersonNode = Node<PersonNodeData, "personCard">
type FlowGenNode = Node<GenerationNodeData, "generationBand">
type FlowNode = FlowPersonNode | FlowGenNode

function PersonCardNode({ data }: NodeProps<FlowPersonNode>) {
  const nameOf = usePersonName()
  const { person, isFocus, isOtherEnd, isSelected, inActiveChain, dimmed, kinKind, kinLabel, nickname, years, action, onPress, onHover } =
    data
  const highlighted = isFocus || isOtherEnd
  const metaText = [nickname && `“${nickname}”`, years].filter(Boolean).join(" · ")

  return (
    <div
      className={cn(
        "group/card relative transition-opacity duration-200",
        dimmed && "opacity-40",
      )}
      style={{ width: CARD_W, height: CARD_H }}
      onMouseEnter={() => onHover(person.id)}
      onMouseLeave={() => onHover(null)}
    >
      <button
        type="button"
        onClick={() => onPress(person.id)}
        title={nameOf(person)}
        className={cn(
          "flex size-full items-center gap-2.5 rounded-xl bg-card px-2.5 text-left shadow-xs ring-1 ring-border transition-all duration-150 dark:bg-[linear-gradient(180deg,#1F2736_0%,#171D28_100%)] dark:ring-[#2F394D] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_8px_22px_-6px_rgba(0,0,0,0.7)]",
          "hover:ring-foreground/30 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:hover:ring-[#43506B]",
          highlighted &&
            "ring-2 ring-brand-ink shadow-md shadow-primary/15 hover:ring-brand-ink dark:bg-[linear-gradient(180deg,#162B26_0%,#12211E_100%)] dark:ring-brand-ink dark:shadow-[inset_0_1px_0_rgba(94,234,212,0.22),0_0_0_1px_rgba(94,234,212,0.3),0_10px_28px_-6px_rgba(16,185,129,0.45)]",
          !highlighted &&
            inActiveChain &&
            "ring-2 ring-gold/85 shadow-sm dark:shadow-[0_0_24px_-6px_rgba(245,185,89,0.35)]",
          !highlighted && !inActiveChain && isSelected && "ring-2 ring-foreground/50 dark:ring-foreground/60",
        )}
      >
        <PersonAvatar person={person} className="size-8 shrink-0 text-xs" />
        <span className="min-w-0 flex-1">
          <span
            className={cn(
              "block truncate text-[13px] leading-tight font-semibold text-foreground",
              isUnnamed(person) && "font-normal text-muted-foreground",
            )}
          >
            {nameOf(person)}
          </span>
          {(kinLabel || metaText) && (
            <span className="mt-1 flex min-w-0 items-center gap-1 text-[11px] leading-tight text-muted-foreground">
              {kinLabel && (
                <span
                  className={cn(
                    "inline-flex max-w-[5.75rem] shrink-0 truncate rounded-full border px-1.5 py-0 text-[10px] leading-4 font-medium",
                    kinshipBadgeClass(kinKind),
                  )}
                >
                  {kinLabel}
                </span>
              )}
              {metaText && <span className="min-w-0 truncate font-mono text-[10.5px] tabular-nums">{metaText}</span>}
            </span>
          )}
        </span>
      </button>
      {action && (
        <span
          className={cn(
            "nodrag nopan pointer-events-none absolute -top-2 -right-2 scale-90 opacity-0 transition-[opacity,scale] duration-150 ease-out motion-reduce:scale-100",
            "group-hover/card:pointer-events-auto group-hover/card:scale-100 group-hover/card:opacity-100",
            "group-has-[:focus-visible]/card:pointer-events-auto group-has-[:focus-visible]/card:scale-100 group-has-[:focus-visible]/card:opacity-100",
            isFocus && "[@media(hover:none)]:pointer-events-auto [@media(hover:none)]:scale-100 [@media(hover:none)]:opacity-100",
          )}
        >
          {action}
        </span>
      )}
    </div>
  )
}

function GenerationBandNode({ data }: NodeProps<FlowGenNode>) {
  return (
    <div className="pointer-events-none flex items-center gap-1.5 rounded-full border border-border/80 bg-card/90 px-2.5 py-0.5 shadow-xs backdrop-blur-sm select-none dark:bg-card-elevated/90">
      <span className="font-mono text-[10px] font-semibold text-brand-ink">
        G.{String(data.genNumber).padStart(2, "0")}
      </span>
      <span className="font-heading text-xs font-medium text-muted-foreground">{data.label}</span>
    </div>
  )
}

const nodeTypes = {
  personCard: PersonCardNode,
  generationBand: GenerationBandNode,
}

type CanvasControllerProps = {
  focusId: string
  placed: { id: string; x: number; y: number }[]
  connectionKey: string | null
  width: number
  height: number
  ready: boolean
  camera?: Camera | null
  onCameraChange?: (camera: Camera) => void
  containerRef: React.RefObject<HTMLDivElement | null>
  treeName: string
  showRadar: boolean
  onToggleRadar: () => void
  bottomCenterSlot?: ReactNode
}

function CanvasController({
  focusId,
  placed,
  connectionKey,
  width,
  height,
  ready,
  camera,
  onCameraChange,
  containerRef,
  treeName,
  showRadar,
  onToggleRadar,
  bottomCenterSlot,
}: CanvasControllerProps) {
  const { t } = useT()
  const { setViewport, zoomIn, zoomOut, getViewport } = useReactFlow()
  const viewport = useViewport()
  const [exporting, setExporting] = useState(false)

  const initialCamera = useRef(camera ?? null)
  const followed = useRef<string | null>(null)
  const wasConnection = useRef(false)
  const reported = useRef<Camera | null>(null)
  const reportTimer = useRef<number | undefined>(undefined)

  const scheduleReport = useCallback(
    (vp: Viewport) => {
      window.clearTimeout(reportTimer.current)
      reportTimer.current = window.setTimeout(() => {
        const rect = containerRef.current?.getBoundingClientRect()
        if (!rect || rect.width === 0 || rect.height === 0) return
        const next = cameraFromView({ x: vp.x, y: vp.y, scale: vp.zoom }, rect.width, rect.height)
        if (sameCamera(next, reported.current)) return
        reported.current = next
        onCameraChange?.(next)
      }, 350)
    },
    [containerRef, onCameraChange],
  )

  useEffect(() => () => window.clearTimeout(reportTimer.current), [])

  const centeredViewport = useCallback(
    (id: string, scale: number): Viewport | null => {
      const rect = containerRef.current?.getBoundingClientRect()
      const target = placed.find((p) => p.id === id)
      if (!rect || !target) return null
      return {
        zoom: scale,
        x: rect.width / 2 - (target.x + CARD_W / 2) * scale,
        y: rect.height / 3 - (target.y + CARD_H / 2) * scale,
      }
    },
    [containerRef, placed],
  )

  const fittedViewport = useCallback((): Viewport | null => {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect || width <= 0 || height <= 0) return null
    const top = 76
    const bottom = 118
    const room = Math.max(1, rect.height - top - bottom)
    const scale = Math.max(MIN_ZOOM, Math.min(1, (rect.width - 40) / width, room / height))
    return { zoom: scale, x: (rect.width - width * scale) / 2, y: top + (room - height * scale) / 2 }
  }, [containerRef, width, height])

  const focusCard = placed.find((p) => p.id === focusId)
  useEffect(() => {
    if (!ready) return
    const key = connectionKey ?? `${focusId}:${focusCard?.x}:${focusCard?.y}`
    if (key === followed.current) return
    const first = followed.current === null
    const swapped = !first && (connectionKey !== null || wasConnection.current)
    const rect = containerRef.current?.getBoundingClientRect()
    const saved = first && initialCamera.current && rect ? initialCamera.current : null

    let next: Viewport | null = null
    if (saved && rect) {
      const v = viewFromCamera(saved, rect.width, rect.height)
      next = { x: v.x, y: v.y, zoom: v.scale }
    } else if (connectionKey) {
      next = fittedViewport()
    } else {
      const currentZoom = getViewport().zoom || 1
      next = centeredViewport(focusId, first || swapped ? 1 : currentZoom)
    }

    if (!next || !rect) return
    followed.current = key
    wasConnection.current = connectionKey !== null

    if (first) {
      reported.current = saved ?? cameraFromView({ x: next.x, y: next.y, scale: next.zoom }, rect.width, rect.height)
      void setViewport(next, { duration: 0 })
    } else if (swapped) {
      void setViewport(next, { duration: 160 })
      scheduleReport(next)
    } else {
      void setViewport(next, { duration: 320 })
      scheduleReport(next)
    }
  }, [ready, focusId, focusCard?.x, focusCard?.y, connectionKey, containerRef, centeredViewport, fittedViewport, getViewport, setViewport, scheduleReport])

  async function handleExportPoster() {
    if (!containerRef.current) return
    setExporting(true)
    try {
      await exportElementAsPng(containerRef.current, `silsilah-${treeName}`)
      toast.success(t("poster.exported"))
    } catch {
      toast.error(t("errors.generic"))
    } finally {
      setExporting(false)
    }
  }

  return (
    <div
      data-export-ignore="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col gap-2 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      <div className="flex items-end justify-between gap-2">
        <div className="pointer-events-auto hidden items-center gap-2.5 rounded-full border border-border bg-card/92 px-3 py-1.5 text-[11px] text-muted-foreground shadow-sm backdrop-blur-md md:flex dark:bg-card-elevated/92 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_12px_32px_-8px_rgba(0,0,0,0.85)]">
          <span className="flex items-center gap-1.5">
            <svg width="16" height="4" aria-hidden>
              <path d="M1 2H15" stroke="var(--lineage)" strokeWidth="2" strokeLinecap="round" />
            </svg>
            {t("relation.biological")}
          </span>
          <span className="flex items-center gap-1.5">
            <svg width="16" height="4" aria-hidden>
              <path d="M1 2H15" stroke="var(--lineage)" strokeWidth="2" strokeDasharray="3 3" strokeLinecap="round" />
            </svg>
            {t("relation.adopted")}
          </span>
          <span className="flex items-center gap-1.5">
            <Heart weight="fill" className="size-3 text-rose" />
            {t("person.partners")}
          </span>
        </div>

        {bottomCenterSlot && <div className="pointer-events-auto mx-auto">{bottomCenterSlot}</div>}

        <div className="pointer-events-auto ml-auto flex items-center gap-1 rounded-full border border-border bg-card/92 p-1 shadow-lg shadow-foreground/[0.06] backdrop-blur-md dark:bg-card-elevated/92 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_12px_32px_-8px_rgba(0,0,0,0.85)]">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant={showRadar ? "secondary" : "ghost"}
                  size="icon-sm"
                  aria-label={t("poster.radar")}
                  className="hidden rounded-full sm:inline-flex"
                  onClick={onToggleRadar}
                />
              }
            >
              <MapPinArea weight="duotone" className="size-4" />
            </TooltipTrigger>
            <TooltipContent>{t("poster.radar")}</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={t("tree.zoomOut")}
                  className="rounded-full"
                  onClick={() => void zoomOut({ duration: 200 })}
                />
              }
            >
              <Minus weight="bold" className="size-3.5" />
            </TooltipTrigger>
            <TooltipContent>{t("tree.zoomOut")}</TooltipContent>
          </Tooltip>
          <span className="hidden min-w-11 text-center font-mono text-[11px] font-medium text-muted-foreground tabular-nums sm:inline">
            <NumberFlow value={Math.round(viewport.zoom * 100)} suffix="%" />
          </span>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={t("tree.zoomIn")}
                  className="rounded-full"
                  onClick={() => void zoomIn({ duration: 200 })}
                />
              }
            >
              <Plus weight="bold" className="size-3.5" />
            </TooltipTrigger>
            <TooltipContent>{t("tree.zoomIn")}</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={t("tree.centerFocus")}
                  className="rounded-full"
                  onClick={() => {
                    const target = centeredViewport(focusId, 1)
                    if (target) {
                      void setViewport(target, { duration: 320 })
                      scheduleReport(target)
                    }
                  }}
                />
              }
            >
              <Crosshair weight="duotone" className="size-4" />
            </TooltipTrigger>
            <TooltipContent>{t("tree.centerFocus")}</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={t("tree.fit")}
                  className="rounded-full"
                  onClick={() => {
                    const whole = fittedViewport()
                    if (whole) {
                      void setViewport(whole, { duration: 320 })
                      scheduleReport(whole)
                    }
                  }}
                />
              }
            >
              <ArrowsOutSimple weight="duotone" className="size-4" />
            </TooltipTrigger>
            <TooltipContent>{t("tree.fit")}</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={t("poster.exportPng")}
                  disabled={exporting}
                  className="rounded-full"
                  onClick={() => void handleExportPoster()}
                />
              }
            >
              {exporting ? <Spinner className="size-3.5" /> : <DownloadSimple weight="duotone" className="size-4" />}
            </TooltipTrigger>
            <TooltipContent>{exporting ? t("poster.exporting") : t("poster.exportPng")}</TooltipContent>
          </Tooltip>
        </div>
      </div>
    </div>
  )
}

export function TreeCanvas({
  family,
  focusId,
  rootId,
  sides,
  connection,
  display,
  selectedId,
  camera,
  onCameraChange,
  ready = true,
  onPress,
  cardAction,
  treeName = "pohon-keluarga",
  bottomCenterSlot,
  children,
}: {
  family: Family
  focusId: string
  rootId: string
  sides?: SidesToJoin | null
  connection?: { ids: string[]; steps: Connection["steps"] } | null
  display: TreeView
  selectedId: string | null
  camera?: Camera | null
  onCameraChange?: (camera: Camera) => void
  ready?: boolean
  onPress: (id: string) => void
  cardAction?: (id: string) => ReactNode
  treeName?: string
  bottomCenterSlot?: ReactNode
  children?: ReactNode
}) {
  const { t } = useT()
  const [mounted, setMounted] = useState(false)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [showRadar, setShowRadar] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const reportTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    setMounted(true)
    return () => window.clearTimeout(reportTimer.current)
  }, [])

  const kin = useMemo(() => kinshipFrom(family.index, family.people, focusId), [family, focusId])
  const { placed, lines, knots, depths, width, height } = useMemo(() => {
    if (connection) return layoutConnection(family, connection)
    const options = { focusId, below: display.below, formerPartners: display.formerPartners }
    return sides ? layoutBothSides(family, sides, options) : layoutTree(family, rootId, options)
  }, [family, rootId, sides, connection, focusId, display.below, display.formerPartners])

  const otherEnd = connection ? connection.ids[connection.ids.length - 1] : null
  const connectionKey = connection ? `${connection.ids.join(">")}:${width}:${height}` : null

  // Illuminate shortest kinship chain when hovering or selecting a relative.
  const activeTargetId = hoveredId && hoveredId !== focusId ? hoveredId : selectedId && selectedId !== focusId ? selectedId : null
  const activeChainIds = useMemo(() => {
    if (!activeTargetId || connection) return null
    const path = connectionPath(family.index, focusId, activeTargetId)
    return path ? new Set(path.ids) : null
  }, [family, focusId, activeTargetId, connection])

  const nodes = useMemo<FlowNode[]>(() => {
    const genNodes: FlowGenNode[] = !connection
      ? Array.from({ length: depths }, (_, depth) => ({
          id: `gen-${depth}`,
          type: "generationBand",
          position: { x: 0, y: depth * (CARD_H + ROW_GAP) + CARD_H / 2 - 10 },
          draggable: false,
          selectable: false,
          focusable: false,
          data: {
            genNumber: depth + 1,
            label: t("tree.generation", { n: depth + 1 }),
          },
        }))
      : []

    const personNodes: FlowPersonNode[] = placed.map(({ id, x, y }) => {
      const person = family.byId.get(id)!
      const k = kin.get(id)
      const inChain = Boolean(activeChainIds?.has(id))
      return {
        id,
        type: "personCard",
        position: { x, y },
        draggable: false,
        selectable: false,
        data: {
          person,
          isFocus: id === focusId,
          isOtherEnd: id === otherEnd,
          isSelected: id === selectedId,
          inActiveChain: inChain,
          dimmed: Boolean(activeChainIds && !inChain),
          kinKind: k ?? null,
          kinLabel: display.kinLabels && k && k !== "self" ? t(kinshipKey(k, person.gender)) : null,
          nickname: cardNickname(person),
          years: display.years ? lifespan(person) : "",
          action: cardAction?.(id),
          onPress,
          onHover: setHoveredId,
        },
      }
    })

    return [...genNodes, ...personNodes]
  }, [placed, depths, connection, family, kin, activeChainIds, focusId, otherEnd, selectedId, display.kinLabels, display.years, cardAction, onPress, t])

  const strokeFor = (kind: string, far?: boolean) =>
    kind === "partner"
      ? { stroke: "var(--lineage-partner)", strokeOpacity: activeChainIds ? 0.3 : 0.62, strokeWidth: 1.6 }
      : {
          stroke: "var(--lineage)",
          strokeOpacity: activeChainIds ? (far ? 0.25 : 0.5) : far ? 0.45 : 0.85,
          strokeWidth: far ? 1.5 : 2.1,
          strokeDasharray: kind === "biological" ? undefined : "5 5",
        }

  return (
    <div ref={containerRef} className="absolute inset-0 overflow-hidden bg-canvas">
      {mounted && (
        <ReactFlowProvider>
          <ReactFlow
            className={ready ? "opacity-100 transition-opacity duration-150" : "opacity-0"}
            nodes={nodes}
            edges={[]}
            nodeTypes={nodeTypes}
            minZoom={MIN_ZOOM}
            maxZoom={MAX_ZOOM}
            nodesDraggable={false}
            nodesConnectable={false}
            elementsSelectable={false}
            panOnScroll
            zoomOnPinch
            proOptions={{ hideAttribution: true }}
            onMoveEnd={(_, vp) => {
              window.clearTimeout(reportTimer.current)
              reportTimer.current = window.setTimeout(() => {
                const rect = containerRef.current?.getBoundingClientRect()
                if (!rect) return
                onCameraChange?.(cameraFromView({ x: vp.x, y: vp.y, scale: vp.zoom }, rect.width, rect.height))
              }, 300)
            }}
          >
            <Background
              variant={BackgroundVariant.Dots}
              gap={22}
              size={1.35}
              color="var(--canvas-dot)"
            />
            <ViewportPortal>
              <svg
                className="pointer-events-none absolute top-0 left-0 overflow-visible"
                width={Math.max(1, width)}
                height={Math.max(1, height)}
                aria-hidden
              >
                {lines.map((line, i) => (
                  <path key={i} d={line.d} fill="none" strokeLinecap="round" {...strokeFor(line.kind, line.far)} />
                ))}
              </svg>
              {knots.map((knot, i) => (
                <span
                  key={i}
                  aria-hidden
                  className="pointer-events-none absolute grid size-5 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-card-elevated ring-1 ring-border shadow-sm"
                  style={{ left: knot.x, top: knot.y }}
                >
                  <Heart
                    weight={knot.ended ? "regular" : "fill"}
                    className={cn("size-3", knot.ended ? "text-muted-foreground opacity-50" : "text-rose")}
                  />
                </span>
              ))}
            </ViewportPortal>
            {showRadar && (
              <MiniMap
                position="bottom-left"
                className="!mb-14 !ml-3 hidden sm:block"
                pannable
                zoomable
                maskColor="color-mix(in oklch, var(--background) 72%, transparent)"
                nodeColor={(node) =>
                  node.type === "personCard"
                    ? (node.data as PersonNodeData).isFocus
                      ? "var(--brand-ink)"
                      : "var(--muted-foreground)"
                    : "transparent"
                }
              />
            )}
            <CanvasController
              focusId={focusId}
              placed={placed}
              connectionKey={connectionKey}
              width={width}
              height={height}
              ready={ready}
              camera={camera}
              onCameraChange={onCameraChange}
              containerRef={containerRef}
              treeName={treeName}
              showRadar={showRadar}
              onToggleRadar={() => setShowRadar((v) => !v)}
              bottomCenterSlot={bottomCenterSlot}
            />
          </ReactFlow>
        </ReactFlowProvider>
      )}
      {children && (
        <div
          data-export-ignore="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 flex min-w-0 gap-2 p-3 *:pointer-events-auto"
        >
          {children}
        </div>
      )}
    </div>
  )
}
