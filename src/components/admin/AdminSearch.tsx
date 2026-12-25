import { useState } from "react";
import { BarChart3Icon, GemIcon, PackageIcon, PlusCircleIcon, SearchIcon, SettingsIcon, UsersIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Command, CommandDialog, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "@/components/ui/command";
import { GemVisual } from "@/components/GemVisual";
import { OrderStatusBadge, usd } from "@/components/admin/AdminShell";
import { SEARCH_COMMAND_CLASS, SEARCH_DIALOG_CLASS, go, searchFilter, useSearchShortcut } from "@/components/GemSearch";
import { gemAlt, gemKeywords } from "@/lib/gems";
import { cn } from "@/lib/utils";
import { useStore } from "@/lib/store";

const pages = [
  { label: "Analytics", href: "/admin", icon: BarChart3Icon },
  { label: "Products", href: "/admin/products", icon: GemIcon },
  { label: "Add product", href: "/admin/products/new", icon: PlusCircleIcon },
  { label: "Orders", href: "/admin/orders", icon: PackageIcon },
  { label: "Customers", href: "/admin/customers", icon: UsersIcon },
  { label: "Settings", href: "/admin/settings", icon: SettingsIcon },
];

/** Admin header search (also Ctrl/⌘ + K): jump to a page, product, order or customer. */
export function AdminSearch({ className }: { className?: string }) {
  const inventory = useStore((s) => s.inventory);
  const orders = useStore((s) => s.orders);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  useSearchShortcut(setOpen);

  // One entry per customer (by email), pointing at their most recent order.
  const customers = [...new Map(orders.map((o) => [o.email, o])).values()].map((o) => {
    const theirs = orders.filter((x) => x.email === o.email);
    return { name: o.customer, email: o.email, country: o.country, count: theirs.length, lastId: theirs[0].id };
  });

  const q = query.trim();
  const keywords = [
    ...pages.map((p) => p.label),
    ...inventory.map(gemKeywords),
    ...orders.map((o) => `${o.id} ${o.customer} ${o.email} ${o.country} ${o.status}`),
    ...customers.map((c) => `${c.name} ${c.email} ${c.country}`),
  ];
  const noMatches = q !== "" && !keywords.some((k) => searchFilter(k, q));

  return (
    <>
      <Button
        variant="outline"
        aria-label="Search the admin"
        onClick={() => setOpen(true)}
        className={cn("h-10 justify-start gap-2 bg-background px-3 font-normal text-muted-foreground hover:bg-muted", className)}
      >
        <SearchIcon />
        <span className="truncate">Search products, orders, customers…</span>
        <kbd className="pointer-events-none ml-auto hidden rounded border bg-muted px-1.5 font-sans text-[10px] font-medium sm:inline">Ctrl K</kbd>
      </Button>

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        showCloseButton
        className={SEARCH_DIALOG_CLASS}
        title="Search the admin"
        description="Search pages, products, orders and customers"
      >
        <Command filter={searchFilter} className={SEARCH_COMMAND_CLASS}>
          <CommandInput placeholder="Search products, orders, customers…" value={query} onValueChange={setQuery} />
          <CommandList className="mt-1 max-h-[min(32rem,65vh)]">
            {noMatches && <p className="px-2 pt-5 pb-3 text-center text-sm text-muted-foreground">Nothing matches “{q}”.</p>}

            <CommandGroup heading="Pages">
              {pages.map((p) => (
                <CommandItem key={p.href} value={`page-${p.href}`} keywords={[p.label]} onSelect={() => go(p.href)} className="px-3 py-2.5">
                  <p.icon className="text-primary" />
                  {p.label}
                </CommandItem>
              ))}
            </CommandGroup>

            <CommandSeparator />
            <CommandGroup heading="Orders">
              {orders.map((o) => (
                <CommandItem
                  key={o.id}
                  value={`order-${o.id}`}
                  keywords={[`${o.id} ${o.customer} ${o.email} ${o.country} ${o.status}`]}
                  onSelect={() => go(`/admin/orders/view?id=${o.id}`)}
                  className="gap-3 px-3 py-2.5"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <PackageIcon />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-medium">
                      {o.id} · {o.customer}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {o.date} · {o.country}
                    </span>
                  </span>
                  <OrderStatusBadge status={o.status} />
                  <span className="w-20 shrink-0 text-right font-medium tabular-nums">{usd(o.totalUsd)}</span>
                </CommandItem>
              ))}
            </CommandGroup>

            <CommandSeparator />
            <CommandGroup heading="Products">
              {inventory.map((g) => (
                <CommandItem
                  key={g.slug}
                  value={`product-${g.slug}`}
                  keywords={[gemKeywords(g)]}
                  onSelect={() => go(`/admin/products/edit?slug=${g.slug}`)}
                  className="gap-3 px-3 py-2.5"
                >
                  <GemVisual image={g.image} tone={g.tone} cut={g.cut} label={gemAlt(g)} className="size-10 shrink-0 rounded-lg" />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-medium">
                      {g.name} · {g.carat} ct
                    </span>
                    <span className="truncate text-xs text-muted-foreground capitalize">
                      {g.status} · {g.origin}
                    </span>
                  </span>
                  <span className="shrink-0 font-medium tabular-nums">{usd(g.priceUsd)}</span>
                </CommandItem>
              ))}
            </CommandGroup>

            <CommandSeparator />
            <CommandGroup heading="Customers">
              {customers.map((c) => (
                <CommandItem
                  key={c.email}
                  value={`customer-${c.email}`}
                  keywords={[`${c.name} ${c.email} ${c.country}`]}
                  onSelect={() => go(`/admin/orders/view?id=${c.lastId}`)}
                  className="gap-3 px-3 py-2.5"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                    {c.name.charAt(0)}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-medium">{c.name}</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {c.email} · {c.country}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {c.count} order{c.count === 1 ? "" : "s"}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
