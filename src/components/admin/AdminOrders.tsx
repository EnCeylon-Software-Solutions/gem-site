import { useEffect, useState } from "react";
import { ChevronRightIcon, PackageIcon, SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AdminShell, OrderStatusBadge, Panel, usd } from "@/components/admin/AdminShell";
import { EmptyState } from "@/components/EmptyState";
import { TablePagination, usePaged } from "@/components/TablePagination";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/gems";
import { useStore } from "@/lib/store";

export function AdminOrders() {
  const orders = useStore((s) => s.orders);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | OrderStatus>("all");

  // Allow links like /admin/orders?status=paid from the analytics page.
  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get("status");
    if (s && (ORDER_STATUSES as string[]).includes(s)) setStatus(s as OrderStatus);
  }, []);

  const q = query.trim().toLowerCase();
  const rows = orders.filter(
    (o) => (status === "all" || o.status === status) && (!q || [o.id, o.customer, o.email, o.country].some((v) => v.toLowerCase().includes(q))),
  );
  const paged = usePaged(rows, 5, `${q}|${status}`);
  const count = (s: "all" | OrderStatus) => (s === "all" ? orders.length : orders.filter((o) => o.status === s).length);
  const open = (id: string) => (window.location.href = `/admin/orders/view?id=${id}`);

  return (
    <AdminShell active="orders" title="Orders" description="Click an order to see the details, update its status and add tracking.">
      <Panel>
        <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1 rounded-lg bg-muted/70 p-1">
            {(["all", ...ORDER_STATUSES] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatus(s)}
                aria-pressed={status === s}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-1.5 text-sm text-muted-foreground capitalize transition hover:text-foreground aria-pressed:bg-background aria-pressed:font-medium aria-pressed:text-foreground aria-pressed:shadow-sm"
              >
                {s}
                <span className="rounded-full bg-muted px-1.5 text-xs tabular-nums">{count(s)}</span>
              </button>
            ))}
          </div>
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search order, customer, country" aria-label="Search orders" className="h-10 w-72 pl-9" />
          </div>
        </div>

        {rows.length ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Gems</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="w-8" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.rows.map((o) => (
                <TableRow
                  key={o.id}
                  tabIndex={0}
                  onClick={() => open(o.id)}
                  onKeyDown={(e) => e.key === "Enter" && open(o.id)}
                  className="group cursor-pointer"
                >
                  <TableCell>
                    <a href={`/admin/orders/view?id=${o.id}`} className="cursor-pointer font-medium group-hover:text-primary" onClick={(e) => e.stopPropagation()}>
                      {o.id}
                    </a>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{o.date}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold">{o.customer.charAt(0)}</span>
                      <div className="min-w-0">
                        <p className="truncate font-medium">{o.customer}</p>
                        <p className="truncate text-xs text-muted-foreground">{o.country}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="max-w-56 truncate text-muted-foreground">{o.items.map((i) => i.name).join(", ")}</TableCell>
                  <TableCell>
                    <OrderStatusBadge status={o.status} />
                  </TableCell>
                  <TableCell className="text-right font-medium tabular-nums">{usd(o.totalUsd)}</TableCell>
                  <TableCell>
                    <ChevronRightIcon className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : null}
        {rows.length ? (
          <TablePagination paged={paged} label="orders" />
        ) : orders.length ? (
          <EmptyState size="sm" icon={SearchIcon} title="No orders match" description="Try a different search or status.">
            <Button
              variant="outline"
              onClick={() => {
                setQuery("");
                setStatus("all");
              }}
            >
              Clear filters
            </Button>
          </EmptyState>
        ) : (
          <EmptyState size="sm" icon={PackageIcon} title="No orders yet" description="New orders appear here as soon as a customer pays, ready for you to pack and ship." tone="from-violet-200 via-purple-500 to-purple-900" />
        )}
      </Panel>
    </AdminShell>
  );
}
