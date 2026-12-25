import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { ArrowUpDownIcon, RotateCcwIcon, SearchIcon, SearchXIcon, SlidersHorizontalIcon, XIcon } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Slider } from "@/components/ui/slider";
import { GemCard } from "@/components/GemCard";
import { EmptyState } from "@/components/EmptyState";
import { COLOURS, CUTS, ORIGINS, matchesQuery, typesInStock, type Gem } from "@/lib/gems";
import { cn } from "@/lib/utils";
import { usePrice, useStore } from "@/lib/store";

const MAX_PRICE = 15000;
const MAX_CARAT = 20;
const PAGE_SIZE = 6;

type Filters = {
  /** Free-text search, e.g. "unheated blue". */
  q: string;
  type: string[];
  cut: string[];
  colour: string[];
  origin: string[];
  treatment: "all" | "Heated" | "Unheated";
  carat: [number, number];
  price: [number, number];
  hideSold: boolean;
  sort: string;
};

const initial: Filters = {
  q: "",
  type: [],
  cut: [],
  colour: [],
  origin: [],
  treatment: "all",
  carat: [0, MAX_CARAT],
  price: [0, MAX_PRICE],
  hideSold: false,
  sort: "newest",
};

const sorts: Record<string, string> = {
  newest: "Newest",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  "carat-desc": "Carat: largest first",
};

function CheckList({
  name,
  options,
  value,
  counts,
  onChange,
}: {
  name: string;
  options: string[];
  value: string[];
  counts: Record<string, number>;
  onChange: (v: string[]) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      {options.map((o) => (
        <Label
          key={o}
          className="cursor-pointer justify-between rounded-lg px-2 py-1.5 font-normal transition-colors hover:bg-muted has-data-checked:bg-primary/5 has-data-checked:font-medium has-data-checked:text-primary"
        >
          <span className="flex items-center gap-2.5">
            <Checkbox
              name={name}
              checked={value.includes(o)}
              onCheckedChange={(checked) => onChange(checked ? [...value, o] : value.filter((v) => v !== o))}
            />
            {o}
          </span>
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground tabular-nums">{counts[o] ?? 0}</span>
        </Label>
      ))}
    </div>
  );
}

const countBy = (gems: Gem[], key: keyof Gem) =>
  gems.reduce<Record<string, number>>((acc, g) => {
    const k = String(g[key]);
    acc[k] = (acc[k] ?? 0) + 1;
    return acc;
  }, {});

function activeCount(f: Filters) {
  return (
    (f.q.trim() ? 1 : 0) +
    f.type.length +
    f.cut.length +
    f.colour.length +
    f.origin.length +
    (f.treatment !== "all" ? 1 : 0) +
    (f.carat[0] > 0 || f.carat[1] < MAX_CARAT ? 1 : 0) +
    (f.price[0] > 0 || f.price[1] < MAX_PRICE ? 1 : 0) +
    (f.hideSold ? 1 : 0)
  );
}

function FilterPanel({ f, set, inventory }: { f: Filters; set: (p: Partial<Filters>) => void; inventory: Gem[] }) {
  const price = usePrice();
  const n = activeCount(f);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2 font-heading font-semibold">
          <SlidersHorizontalIcon className="size-4 text-primary" /> Filters
          {n > 0 && <Badge className="h-5 min-w-5 px-1.5">{n}</Badge>}
        </p>
        {n > 0 && (
          <Button variant="ghost" size="sm" onClick={() => set(initial)}>
            <RotateCcwIcon /> Reset
          </Button>
        )}
      </div>
      <Accordion multiple defaultValue={["type", "treatment", "carat", "price"]}>
        <AccordionItem value="type">
          <AccordionTrigger>Gem type</AccordionTrigger>
          <AccordionContent>
            <CheckList name="type" options={typesInStock(inventory)} value={f.type} counts={countBy(inventory, "type")} onChange={(type) => set({ type })} />
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="treatment">
          <AccordionTrigger>Treatment</AccordionTrigger>
          <AccordionContent>
            <RadioGroup value={f.treatment} onValueChange={(v) => set({ treatment: v as Filters["treatment"] })} className="grid grid-cols-3 gap-2">
              {(["all", "Unheated", "Heated"] as const).map((t) => (
                <Label
                  key={t}
                  className="cursor-pointer justify-center gap-0 rounded-lg border px-1 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted has-data-checked:border-primary has-data-checked:bg-primary/5 has-data-checked:text-primary"
                >
                  <RadioGroupItem value={t} className="absolute opacity-0" />
                  {t === "all" ? "Any" : t}
                </Label>
              ))}
            </RadioGroup>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="carat">
          <AccordionTrigger>Carat</AccordionTrigger>
          <AccordionContent className="flex flex-col gap-4 pt-2">
            <Slider min={0} max={MAX_CARAT} step={0.1} value={f.carat} onValueChange={(v) => set({ carat: v as [number, number] })} />
            <div className="flex justify-between gap-2 text-xs">
              <span className="rounded-md border px-2 py-1 tabular-nums">{f.carat[0].toFixed(1)} ct</span>
              <span className="rounded-md border px-2 py-1 tabular-nums">
                {f.carat[1].toFixed(1)} ct
                {f.carat[1] === MAX_CARAT && "+"}
              </span>
            </div>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="price">
          <AccordionTrigger>Price</AccordionTrigger>
          <AccordionContent className="flex flex-col gap-4 pt-2">
            <Slider min={0} max={MAX_PRICE} step={100} value={f.price} onValueChange={(v) => set({ price: v as [number, number] })} />
            <div className="flex justify-between gap-2 text-xs">
              <span className="rounded-md border px-2 py-1 tabular-nums">{price(f.price[0])}</span>
              <span className="rounded-md border px-2 py-1 tabular-nums">
                {price(f.price[1])}
                {f.price[1] === MAX_PRICE && "+"}
              </span>
            </div>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="cut">
          <AccordionTrigger>Cut</AccordionTrigger>
          <AccordionContent>
            <CheckList name="cut" options={CUTS} value={f.cut} counts={countBy(inventory, "cut")} onChange={(cut) => set({ cut })} />
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="colour">
          <AccordionTrigger>Colour</AccordionTrigger>
          <AccordionContent>
            <CheckList name="colour" options={COLOURS} value={f.colour} counts={countBy(inventory, "colour")} onChange={(colour) => set({ colour })} />
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="origin">
          <AccordionTrigger>Origin</AccordionTrigger>
          <AccordionContent>
            <CheckList name="origin" options={ORIGINS} value={f.origin} counts={countBy(inventory, "origin")} onChange={(origin) => set({ origin })} />
          </AccordionContent>
        </AccordionItem>
      </Accordion>
      <Label className="cursor-pointer rounded-lg border px-3 py-2.5 font-normal transition-colors hover:bg-muted has-data-checked:border-primary has-data-checked:bg-primary/5">
        <Checkbox checked={f.hideSold} onCheckedChange={(hideSold) => set({ hideSold })} />
        Hide sold gems
      </Label>
    </div>
  );
}

/** Removable chips for the filters currently applied. */
function ActiveChips({ f, set }: { f: Filters; set: (p: Partial<Filters>) => void }) {
  const price = usePrice();
  const chips: { label: string; clear: () => void }[] = [
    ...(f.q.trim() ? [{ label: `“${f.q.trim()}”`, clear: () => set({ q: "" }) }] : []),
    ...(["type", "cut", "colour", "origin"] as const).flatMap((k) =>
      f[k].map((v) => ({ label: v, clear: () => set({ [k]: f[k].filter((x) => x !== v) }) })),
    ),
    ...(f.treatment !== "all" ? [{ label: f.treatment, clear: () => set({ treatment: "all" }) }] : []),
    ...(f.carat[0] > 0 || f.carat[1] < MAX_CARAT
      ? [{ label: `${f.carat[0].toFixed(1)}–${f.carat[1].toFixed(1)} ct`, clear: () => set({ carat: initial.carat }) }]
      : []),
    ...(f.price[0] > 0 || f.price[1] < MAX_PRICE
      ? [{ label: `${price(f.price[0])}–${price(f.price[1])}`, clear: () => set({ price: initial.price }) }]
      : []),
    ...(f.hideSold ? [{ label: "Hiding sold", clear: () => set({ hideSold: false }) }] : []),
  ];
  if (!chips.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((c) => (
        <Badge key={c.label} variant="secondary" className="h-7 gap-1 pr-1 pl-2.5 text-xs">
          {c.label}
          <Button variant="ghost" size="icon-xs" className="size-5 rounded-full" aria-label={`Remove ${c.label} filter`} onClick={c.clear}>
            <XIcon />
          </Button>
        </Badge>
      ))}
      <Button variant="link" size="sm" onClick={() => set(initial)}>
        Clear all
      </Button>
    </div>
  );
}

export function ShopCatalog() {
  const inventory = useStore((s) => s.inventory);
  const [f, setF] = useState<Filters>(initial);
  const [page, setPage] = useState(1);
  const top = useRef<HTMLDivElement>(null);
  const set = (p: Partial<Filters>) => {
    setF((prev) => ({ ...prev, ...p }));
    setPage(1);
  };

  // Read shareable filters such as /shop?type=Sapphire&treatment=Unheated or /shop?q=blue
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const list = (k: string) => q.getAll(k).flatMap((v) => v.split(","));
    const t = q.get("treatment");
    set({
      q: q.get("q") ?? "",
      type: list("type"),
      colour: list("colour"),
      cut: list("cut"),
      treatment: t === "Heated" || t === "Unheated" ? t : "all",
    });
  }, []);

  const results = useMemo(() => {
    const r = inventory.filter(
      (g) =>
        matchesQuery(g, f.q) &&
        (!f.type.length || f.type.includes(g.type)) &&
        (!f.cut.length || f.cut.includes(g.cut)) &&
        (!f.colour.length || f.colour.includes(g.colour)) &&
        (!f.origin.length || f.origin.includes(g.origin)) &&
        (f.treatment === "all" || g.treatment === f.treatment) &&
        g.carat >= f.carat[0] &&
        (f.carat[1] === MAX_CARAT || g.carat <= f.carat[1]) &&
        g.priceUsd >= f.price[0] &&
        (f.price[1] === MAX_PRICE || g.priceUsd <= f.price[1]) &&
        !(f.hideSold && g.status === "sold"),
    );
    if (f.sort === "price-asc") r.sort((a, b) => a.priceUsd - b.priceUsd);
    if (f.sort === "price-desc") r.sort((a, b) => b.priceUsd - a.priceUsd);
    if (f.sort === "carat-desc") r.sort((a, b) => b.carat - a.carat);
    return r;
  }, [inventory, f]);

  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const visible = results.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const goTo = (n: number) => (e: MouseEvent) => {
    e.preventDefault();
    if (n < 1 || n > pageCount || n === current) return;
    setPage(n);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div ref={top} className="grid scroll-mt-24 gap-8 lg:grid-cols-[17rem_1fr]">
      <aside className="hidden lg:block">
        <div className="rounded-xl bg-card p-5 shadow-sm ring-1 ring-foreground/10">
          <FilterPanel f={f} set={set} inventory={inventory} />
        </div>
      </aside>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3 rounded-xl bg-muted/50 p-3 ring-1 ring-foreground/5 sm:p-4">
          <InputGroup className="h-11 bg-background">
            <InputGroupAddon>
              <SearchIcon />
            </InputGroupAddon>
            <InputGroupInput
              type="search"
              aria-label="Search gems"
              placeholder="Search by name, colour, origin or lab, e.g. unheated blue"
              value={f.q}
              onChange={(e) => set({ q: e.target.value })}
            />
            {f.q && (
              <InputGroupAddon align="inline-end">
                <InputGroupButton size="icon-xs" aria-label="Clear search" onClick={() => set({ q: "" })}>
                  <XIcon />
                </InputGroupButton>
              </InputGroupAddon>
            )}
          </InputGroup>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm">
              {results.length ? (
                <>
                  Showing{" "}
                  <span className="font-semibold">
                    {(current - 1) * PAGE_SIZE + 1}–{(current - 1) * PAGE_SIZE + visible.length}
                  </span>{" "}
                  of <span className="font-semibold">{results.length}</span> certified gems
                </>
              ) : (
                <span className="text-muted-foreground">No gems found</span>
              )}
            </p>
            <div className="flex items-center gap-2">
              <Sheet>
                <SheetTrigger render={<Button variant="outline" className="bg-background lg:hidden" />}>
                  <SlidersHorizontalIcon /> Filters
                  {activeCount(f) > 0 && <Badge className="h-5 min-w-5 px-1.5">{activeCount(f)}</Badge>}
                </SheetTrigger>
                <SheetContent side="left" className="overflow-y-auto">
                  <SheetHeader>
                    <SheetTitle>Filter gems</SheetTitle>
                  </SheetHeader>
                  <div className="px-4 pb-6">
                    <FilterPanel f={f} set={set} inventory={inventory} />
                  </div>
                </SheetContent>
              </Sheet>
              <span className="hidden text-sm text-muted-foreground sm:inline">Sort by</span>
              <Select value={f.sort} onValueChange={(sort) => set({ sort: sort as string })}>
                <SelectTrigger aria-label="Sort" className="bg-background">
                  <ArrowUpDownIcon className="text-muted-foreground" />
                  <SelectValue>{(v: string) => sorts[v]}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(sorts).map(([k, label]) => (
                    <SelectItem key={k} value={k}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <ActiveChips f={f} set={set} />
        </div>
        {results.length ? (
          <>
            <div className="grid grid-cols-2 gap-4 sm:gap-6 xl:grid-cols-3">
              {visible.map((g) => (
                <GemCard key={g.slug} gem={g} />
              ))}
            </div>
            {pageCount > 1 && (
              <Pagination className="pt-4">
                <PaginationContent className="rounded-lg bg-muted/50 p-1 ring-1 ring-foreground/5">
                  <PaginationItem>
                    <PaginationPrevious
                      href="#"
                      onClick={goTo(current - 1)}
                      aria-disabled={current === 1}
                      className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
                    />
                  </PaginationItem>
                  {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
                    <PaginationItem key={n}>
                      <PaginationLink
                        href="#"
                        isActive={n === current}
                        onClick={goTo(n)}
                        className="data-[active=true]:border-transparent data-[active=true]:bg-primary data-[active=true]:text-primary-foreground data-[active=true]:hover:bg-primary/90 data-[active=true]:hover:text-primary-foreground"
                      >
                        {n}
                      </PaginationLink>
                    </PaginationItem>
                  ))}
                  <PaginationItem>
                    <PaginationNext
                      href="#"
                      onClick={goTo(current + 1)}
                      aria-disabled={current === pageCount}
                      className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            )}
          </>
        ) : (
          <EmptyState
            icon={SearchXIcon}
            title={f.q.trim() ? `No gems match “${f.q.trim()}”` : "No gems match these filters"}
            description="Try a different search, widen the carat or price range, or tell us what you're looking for and we'll source it for you."
            tone="from-violet-200 via-purple-500 to-purple-900"
          >
            <Button size="lg" className="h-11 px-6" onClick={() => set(initial)}>
              <RotateCcwIcon /> Clear filters
            </Button>
            <a href="/contact" className={cn(buttonVariants({ variant: "outline", size: "lg", className: "h-11 px-6" }))}>
              Request a gem
            </a>
          </EmptyState>
        )}
      </div>
    </div>
  );
}
