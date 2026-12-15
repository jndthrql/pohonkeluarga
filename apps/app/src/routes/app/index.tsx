import { useState } from "react"
import { Link, createFileRoute, useRouter } from "@tanstack/react-router"
import NumberFlow from "@number-flow/react"
import { motion } from "motion/react"
import { ArrowRight, Plus, TreeStructure } from "@phosphor-icons/react/ssr"
import { DevDataToggle, useDevFixture } from "@/components/dev-data-toggle"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import { createTree, listTrees } from "@/functions/trees"
import { useT } from "@/i18n/context"
import { errorKey } from "@/lib/error-message"

export const Route = createFileRoute("/app/")({
  loader: () => listTrees(),
  component: TreesPage,
})

function NewTreeDialog({ trigger }: { trigger: React.ReactElement }) {
  const { t } = useT()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-heading text-lg">{t("trees.new")}</DialogTitle>
        </DialogHeader>
        <form
          className="flex flex-col gap-4"
          onSubmit={async (event) => {
            event.preventDefault()
            const name = String(new FormData(event.currentTarget).get("name") ?? "").trim()
            if (!name) return
            setPending(true)
            try {
              const { id } = await createTree({ data: { name } })
              setOpen(false)
              await router.navigate({ to: "/app/t/$treeId", params: { treeId: id } })
            } catch (error) {
              toast.error(t(errorKey(error)))
            } finally {
              setPending(false)
            }
          }}
        >
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="tree-name">{t("trees.name")}</FieldLabel>
              <Input id="tree-name" name="name" placeholder={t("trees.namePlaceholder")} maxLength={80} required autoFocus />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button type="submit" disabled={pending}>
              {pending && <Spinner data-icon="inline-start" />}
              {t("common.save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function TreesPage() {
  const loaded = Route.useLoaderData()
  const trees = useDevFixture(loaded, (fixtures, mode) => fixtures.fixtureTrees(mode) as typeof loaded)
  const { t } = useT()
  return (
    <main className="heirloom-mesh mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-10 sm:px-6">
      <DevDataToggle />
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">{t("trees.title")}</h1>
        </div>
        {trees.length > 0 && (
          <NewTreeDialog
            trigger={
              <Button size="sm">
                <Plus weight="bold" data-icon="inline-start" />
                {t("trees.new")}
              </Button>
            }
          />
        )}
      </div>
      {trees.length === 0 ? (
        <Empty className="rounded-2xl border border-dashed border-border/80 bg-card/60 py-16 backdrop-blur-sm">
          <EmptyHeader>
            <EmptyMedia variant="icon" className="bg-primary/10 text-brand-ink dark:bg-white/[0.06]">
              <TreeStructure weight="duotone" className="size-6" />
            </EmptyMedia>
            <EmptyTitle className="font-heading text-lg">{t("trees.emptyTitle")}</EmptyTitle>
            <EmptyDescription>{t("trees.emptyBody")}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <NewTreeDialog
              trigger={
                <Button>
                  <Plus weight="bold" data-icon="inline-start" />
                  {t("trees.new")}
                </Button>
              }
            />
          </EmptyContent>
        </Empty>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {trees.map((tree) => (
            <motion.div
              key={tree.id}
              whileHover={{ y: -2 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
            >
              <Link
                to="/app/t/$treeId"
                params={{ treeId: tree.id }}
                className="group flex items-center gap-3.5 rounded-2xl border border-border bg-card p-4 shadow-xs transition-all hover:border-brand-ink/45 hover:shadow-md dark:bg-card dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_10px_28px_-10px_rgba(0,0,0,0.75)]"
              >
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-brand-ink ring-1 ring-primary/20 transition-colors group-hover:bg-primary group-hover:text-primary-foreground dark:bg-white/[0.05] dark:ring-white/10">
                  <TreeStructure weight="duotone" className="size-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-heading text-base font-semibold tracking-tight text-foreground">
                    {tree.name}
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                      <NumberFlow value={tree.people} />
                      <span>{t("tree.people").toLowerCase()}</span>
                    </span>
                    <span>·</span>
                    <Badge variant="secondary" className="h-4 border border-border/70 px-1.5 text-[10px]">
                      {t(`roles.${tree.role}`)}
                    </Badge>
                  </div>
                </div>
                <ArrowRight
                  weight="bold"
                  className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-brand-ink"
                />
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </main>
  )
}
