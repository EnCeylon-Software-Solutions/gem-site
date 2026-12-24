import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { SlidersHorizontalIcon } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { COLOURS, CUTS, GEM_TYPES, ORIGINS } from "@/lib/gems";
import { usePrice, useStore } from "@/lib/store";

const MAX_PRICE = 15000;
const MAX_CARAT = 7;
const PAGE_SIZE = 6;

type Filters = {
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

function CheckList({ name, options, value, onChange }: { name: string; options: string[]; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="flex flex-col gap-2.5">
      {options.map((o) => (
        <Label key={o} className="font-normal">
          <Checkbox
            name={name}
            checked={value.includes(o)}
            onCheckedChange={(checked) => onChange(checked ? [...value, o] : value.filter((v) => v !== o))}
          />
          {o}
        </Label>
      ))}
    </div>
  );
}

function FilterPanel({ f, set }: { f: Filters; set: (p: Partial<Filters>) => void }) {
  const price = usePrice();
  return (
    <div className="flex flex-col gap-4">
      <Accordion multiple defaultValue={["type", "treatment", "carat", "price"]}>
        <AccordionItem value="type">
          <AccordionTrigger>Gem type</AccordionTrigger>
          <AccordionContent>
            <CheckList name="type" options={GEM_TYPES} value={f.type} onChange={(type) => set({ type })} />
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="treatment">
          <AccordionTrigger>Treatment</AccordionTrigger>
          <AccordionContent>
            <RadioGroup value={f.treatment} onValueChange={(v) => set({ treatment: v as Filters["treatment"] })}>
              {(["all", "Unheated", "Heated"] as const).map((t) => (
                <Label key={t} className="font-normal">
                  <RadioGroupItem value={t} />
                  {t === "all" ? "Any" : t}
                </Label>
              ))}
            </RadioGroup>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="carat">
          <AccordionTrigger>Carat</AccordionTrigger>
          <AccordionContent className="flex flex-col gap-3">
            <Slider min={0} max={MAX_CARAT} step={0.1} value={f.carat} onValueChange={(v) => set({ carat: v as [number, number] })} />
            <p className="text-muted-foreground">
              {f.carat[0].toFixed(1)} ct – {f.carat[1].toFixed(1)} ct
            </p>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="price">
          <AccordionTrigger>Price</AccordionTrigger>
          <AccordionContent className="flex flex-col gap-3">
            <Slider min={0} max={MAX_PRICE} step={100} value={f.price} onValueChange={(v) => set({ price: v as [number, number] })} />
            <p className="text-muted-foreground">
              {price(f.price[0])} – {price(f.price[1])}
              {f.price[1] === MAX_PRICE && "+"}
            </p>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="cut">
          <AccordionTrigger>Cut</AccordionTrigger>
          <AccordionContent>
            <CheckList name="cut" options={CUTS} value={f.cut} onChange={(cut) => set({ cut })} />
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="colour">
          <AccordionTrigger>Colour</AccordionTrigger>
          <AccordionContent>
            <CheckList name="colour" options={COLOURS} value={f.colour} onChange={(colour) => set({ colour })} />
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="origin">
          <AccordionTrigger>Origin</AccordionTrigger>
          <AccordionContent>
            <CheckList name="origin" options={ORIGINS} value={f.origin} onChange={(origin) => set({ origin })} />
          </AccordionContent>
        </AccordionItem>
      </Accordion>
      <Label className="font-normal">
        <Checkbox checked={f.hideSold} onCheckedChange={(hideSold) => set({ hideSold })} />
        Hide sold gems
      </Label>
      <Button variant="outline" onClick={() => set(initial)}>
        Clear filters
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

  // Read shareable filters such as /shop?type=Sapphire&treatment=Unheated
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const list = (k: string) => q.getAll(k).flatMap((v) => v.split(","));
    const t = q.get("treatment");
    set({
      type: list("type"),
      colour: list("colour"),
      cut: list("cut"),
      treatment: t === "Heated" || t === "Unheated" ? t : "all",
    });
  }, []);

  const results = useMemo(() => {
    const r = inventory.filter(
      (g) =>
        (!f.type.length || f.type.includes(g.type)) &&
        (!f.cut.length || f.cut.includes(g.cut)) &&
        (!f.colour.length || f.colour.includes(g.colour)) &&
        (!f.origin.length || f.origin.includes(g.origin)) &&
        (f.treatment === "all" || g.treatment === f.treatment) &&
        g.carat >= f.carat[0] &&
        g.carat <= f.carat[1] &&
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
    <div ref={top} className="grid scroll-mt-24 gap-8 lg:grid-cols-[16rem_1fr]">
      <aside className="hidden lg:block">
        <FilterPanel f={f} set={set} />
      </aside>
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            {results.length
              ? `Showing ${(current - 1) * PAGE_SIZE + 1}–${(current - 1) * PAGE_SIZE + visible.length} of ${results.length} gems`
              : "0 gems"}
          </p>
          <div className="flex items-center gap-2">
            <Sheet>
              <SheetTrigger render={<Button variant="outline" className="lg:hidden" />}>
                <SlidersHorizontalIcon /> Filters
              </SheetTrigger>
              <SheetContent side="left" className="overflow-y-auto">
                <SheetHeader>
                  <SheetTitle>Filters</SheetTitle>
                </SheetHeader>
                <div className="px-4 pb-6">
                  <FilterPanel f={f} set={set} />
                </div>
              </SheetContent>
            </Sheet>
            <Select value={f.sort} onValueChange={(sort) => set({ sort: sort as string })}>
              <SelectTrigger aria-label="Sort">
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
        {results.length ? (
          <>
            <div className="grid grid-cols-2 gap-4 sm:gap-6 xl:grid-cols-3">
              {visible.map((g) => (
                <GemCard key={g.slug} gem={g} />
              ))}
            </div>
            {pageCount > 1 && (
              <Pagination>
                <PaginationContent>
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
                      <PaginationLink href="#" isActive={n === current} onClick={goTo(n)}>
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
          <div className="rounded-xl border border-dashed p-12 text-center">
            <p className="font-medium">No gems match these filters</p>
            <p className="text-sm text-muted-foreground">Try widening the carat or price range.</p>
            <Button variant="link" onClick={() => set(initial)}>
              Clear filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
