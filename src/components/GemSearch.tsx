import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { ArrowRightIcon, GemIcon, SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Command, CommandDialog, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "@/components/ui/command";
import { GemVisual } from "@/components/GemVisual";
import { gemAlt, gemKeywords, matchesQuery, typesInStock } from "@/lib/gems";
import { cn } from "@/lib/utils";
import { usePrice, useStore } from "@/lib/store";

export const go = (href: string) => {
  window.location.href = href;
};

/** Same rule as the shop's search box: every word of the search must appear in the item's keywords. */
export const searchFilter = (value: string, search: string, keywords?: string[]) => {
  const text = (keywords?.length ? keywords.join(" ") : value).toLowerCase();
  return search.toLowerCase().split(/\s+/).filter(Boolean).every((w) => text.includes(w)) ? 1 : 0;
};

/**
 * Shared look for search palettes (storefront and admin): large, near the top, fade only, and the close
 * button pinned to the screen corner. The box is centred without a transform so the fixed close button
 * stays relative to the screen.
 */
export const SEARCH_DIALOG_CLASS =
  "top-[12vh]! right-0! left-0! mx-auto translate-none! animate-none! transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 sm:max-w-2xl **:data-[slot=dialog-close]:fixed **:data-[slot=dialog-close]:top-4 **:data-[slot=dialog-close]:right-4 sm:**:data-[slot=dialog-close]:top-6 sm:**:data-[slot=dialog-close]:right-6 **:data-[slot=dialog-close]:size-9 **:data-[slot=dialog-close]:rounded-full **:data-[slot=dialog-close]:bg-background **:data-[slot=dialog-close]:shadow-lg **:data-[slot=dialog-close]:ring-1 **:data-[slot=dialog-close]:ring-foreground/10 **:data-[slot=dialog-close]:hover:bg-muted";
export const SEARCH_COMMAND_CLASS = "p-2 **:data-[slot=input-group]:h-12! **:data-[slot=command-input]:text-base";

/** Opens/closes a search palette with Ctrl/⌘ + K. */
export function useSearchShortcut(setOpen: Dispatch<SetStateAction<boolean>>) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setOpen]);
}

/** Header search: a button that opens a command palette (also Ctrl/⌘ + K) to find gems by name, colour, origin or lab. */
export function GemSearch({ className }: { className?: string }) {
  const inventory = useStore((s) => s.inventory);
  const price = usePrice();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  useSearchShortcut(setOpen);

  const q = query.trim();
  const types = typesInStock(inventory);
  const noMatches = q !== "" && !inventory.some((g) => matchesQuery(g, q)) && !types.some((t) => searchFilter(t, q));

  return (
    <>
      <Button
        variant="outline"
        aria-label="Search gems"
        onClick={() => setOpen(true)}
        className={cn("bg-background text-muted-foreground hover:bg-muted", className)}
      >
        <SearchIcon />
        <span className="hidden xl:inline">Search gems…</span>
        <kbd className="pointer-events-none ml-3 hidden rounded border bg-muted px-1.5 font-sans text-[10px] font-medium xl:inline">Ctrl K</kbd>
      </Button>

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        showCloseButton
        className={SEARCH_DIALOG_CLASS}
        title="Search gems" description="Search by name, colour, origin or certificate lab">
        <Command filter={searchFilter} className={SEARCH_COMMAND_CLASS}>
          <CommandInput placeholder="Search by name, colour, origin or lab…" value={query} onValueChange={setQuery} />
          <CommandList className="mt-1 max-h-[min(32rem,65vh)]">
            {noMatches && (
              <div className="px-2 pt-5 pb-2 text-center text-sm">
                <p className="text-muted-foreground">No gems match “{q}”.</p>
                <a href="/contact" className="mt-1 inline-block cursor-pointer font-medium text-primary hover:underline">
                  Ask us to source it
                </a>
              </div>
            )}

            {q && (
              <CommandGroup>
                <CommandItem forceMount value={`search-all ${q}`} onSelect={() => go(`/shop?q=${encodeURIComponent(q)}`)} className="px-3 py-3 text-base">
                  <SearchIcon />
                  See all results for “{q}”
                  <ArrowRightIcon className="ml-auto text-muted-foreground" />
                </CommandItem>
              </CommandGroup>
            )}

            <CommandGroup heading="Gems">
              {inventory.map((g) => (
                <CommandItem key={g.slug} value={g.slug} keywords={[gemKeywords(g)]} onSelect={() => go(`/gems/${g.slug}`)} className="gap-4 px-3 py-3">
                  <GemVisual image={g.image} tone={g.tone} cut={g.cut} label={gemAlt(g)} className="size-14 shrink-0 rounded-lg" />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-base font-medium">
                      {g.name} · {g.carat} ct
                    </span>
                    <span className="truncate text-sm text-muted-foreground">
                      {g.origin} · {g.treatment} · {g.certificate.lab}
                    </span>
                  </span>
                  <span className={cn("shrink-0 text-base font-semibold tabular-nums", g.status === "sold" && "text-muted-foreground line-through")}>
                    {price(g.priceUsd)}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>

            <CommandSeparator />
            <CommandGroup heading="Browse by type">
              {types.map((t) => (
                <CommandItem key={t} value={`type-${t}`} keywords={[t]} onSelect={() => go(`/shop?type=${t}`)} className="px-3 py-2.5">
                  <GemIcon className="text-primary" />
                  {t}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
