import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ExternalLinkIcon, GemIcon, PencilIcon, PlusIcon, SearchIcon, Trash2Icon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AdminShell, Panel, usd } from "@/components/admin/AdminShell";
import { EmptyState } from "@/components/EmptyState";
import { TablePagination, usePaged } from "@/components/TablePagination";
import { GemVisual } from "@/components/GemVisual";
import { cn } from "@/lib/utils";
import { GEM_TYPES, gemAlt, gems as seedGems, type Gem, type GemStatus } from "@/lib/gems";
import { setState, useStore } from "@/lib/store";

const STATUSES: GemStatus[] = ["available", "reserved", "sold"];
const statusDot: Record<GemStatus, string> = { available: "bg-emerald-500", reserved: "bg-amber-500", sold: "bg-red-500" };
/** Gems that existed at build time have a public page; ones added in the dashboard appear in the shop list only (demo). */
const hasPage = new Set(seedGems.map((g) => g.slug));

export function AdminProducts() {
  const inventory = useStore((s) => s.inventory);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | GemStatus>("all");
  const [type, setType] = useState("all");

  const counts = useMemo(
    () => ({ all: inventory.length, ...Object.fromEntries(STATUSES.map((s) => [s, inventory.filter((g) => g.status === s).length])) }) as Record<string, number>,
    [inventory],
  );
  const q = query.trim().toLowerCase();
  const rows = inventory.filter(
    (g) =>
      (status === "all" || g.status === status) &&
      (type === "all" || g.type === type) &&
      (!q || [g.name, g.type, g.certificate.number, g.certificate.lab, g.colour].some((v) => v.toLowerCase().includes(q))),
  );

  const paged = usePaged(rows, 5, `${q}|${status}|${type}`);

  const update = (slug: string, patch: Partial<Gem>) => setState((s) => ({ inventory: s.inventory.map((g) => (g.slug === slug ? { ...g, ...patch } : g)) }));
  const remove = (g: Gem) => {
    const index = inventory.findIndex((x) => x.slug === g.slug);
    setState((s) => ({ inventory: s.inventory.filter((x) => x.slug !== g.slug) }));
    toast(`${g.name} removed`, {
      action: {
        label: "Undo",
        onClick: () => setState((s) => ({ inventory: [...s.inventory.slice(0, index), g, ...s.inventory.slice(index)] })),
      },
    });
  };

  return (
    <AdminShell
      active="products"
      title="Products"
      description="Every gem in your store. Changes show on the storefront straight away."
      actions={
        <a href="/admin/products/new" className={cn(buttonVariants({ size: "lg", className: "h-10 px-4" }))}>
          <PlusIcon /> Add product
        </a>
      }
    >
      <Panel>
        <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1 rounded-lg bg-muted/70 p-1">
            {(["all", ...STATUSES] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatus(s)}
                aria-pressed={status === s}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-1.5 text-sm text-muted-foreground capitalize transition hover:text-foreground aria-pressed:bg-background aria-pressed:font-medium aria-pressed:text-foreground aria-pressed:shadow-sm"
              >
                {s !== "all" && <span className={cn("size-2 rounded-full", statusDot[s])} />}
                {s}
                <span className="rounded-full bg-muted px-1.5 text-xs tabular-nums">{counts[s]}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, lab, report no." aria-label="Search products" className="h-10 w-64 pl-9" />
            </div>
            <Select value={type} onValueChange={(v) => setType(v as string)}>
              <SelectTrigger className="h-10 data-[size=default]:h-10" aria-label="Gem type">
                <SelectValue>{(v: string) => (v === "all" ? "All gem types" : v)}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All gem types</SelectItem>
                {GEM_TYPES.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {rows.length ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Specs</TableHead>
                <TableHead>Certificate</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.rows.map((g) => (
                <TableRow key={g.slug} className="group">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <GemVisual image={g.image} tone={g.tone} cut={g.cut} label={gemAlt(g)} className="size-12 shrink-0 rounded-lg" />
                      <div className="min-w-0">
                        <a href={`/admin/products/edit?slug=${g.slug}`} className="block cursor-pointer truncate font-medium hover:text-primary">
                          {g.name}
                        </a>
                        <span className="text-xs text-muted-foreground">{g.type}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {g.carat} ct · {g.cut} · {g.colour}
                    {g.treatment === "Unheated" && <Badge className="ml-2 bg-amber-100 text-amber-900">Unheated</Badge>}
                  </TableCell>
                  <TableCell>
                    <span className="font-medium">{g.certificate.lab}</span> <span className="text-muted-foreground">{g.certificate.number}</span>
                  </TableCell>
                  <TableCell className="text-right font-medium tabular-nums">{usd(g.priceUsd)}</TableCell>
                  <TableCell>
                    <Select value={g.status} onValueChange={(v) => update(g.slug, { status: v as GemStatus })}>
                      <SelectTrigger size="sm" aria-label={`Status of ${g.name}`} className="capitalize">
                        <span className={cn("size-2 rounded-full", statusDot[g.status])} />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUSES.map((s) => (
                          <SelectItem key={s} value={s} className="capitalize">
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <a href={`/admin/products/edit?slug=${g.slug}`} aria-label={`Edit ${g.name}`} className={cn(buttonVariants({ variant: "ghost", size: "icon-sm" }))}>
                        <PencilIcon />
                      </a>
                      {hasPage.has(g.slug) && (
                        <a href={`/gems/${g.slug}`} target="_blank" rel="noreferrer" aria-label={`View ${g.name} on the store`} className={cn(buttonVariants({ variant: "ghost", size: "icon-sm" }))}>
                          <ExternalLinkIcon />
                        </a>
                      )}
                      <Button variant="ghost" size="icon-sm" className="hover:bg-destructive/10 hover:text-destructive" aria-label={`Remove ${g.name}`} onClick={() => remove(g)}>
                        <Trash2Icon />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : null}
        {rows.length ? (
          <TablePagination paged={paged} label="products" />
        ) : inventory.length ? (
          <EmptyState size="sm" icon={SearchIcon} title="No products match" description="Try a different search, status or gem type.">
            <Button
              variant="outline"
              onClick={() => {
                setQuery("");
                setStatus("all");
                setType("all");
              }}
            >
              Clear filters
            </Button>
          </EmptyState>
        ) : (
          <EmptyState size="sm" icon={GemIcon} title="No products yet" description="Add your first gem with its photos, specifications and certificate PDF.">
            <a href="/admin/products/new" className={cn(buttonVariants({ size: "lg", className: "h-10 px-5" }))}>
              <PlusIcon /> Add your first gem
            </a>
          </EmptyState>
        )}
      </Panel>
    </AdminShell>
  );
}
