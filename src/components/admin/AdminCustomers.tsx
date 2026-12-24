import { useState } from "react";
import { GlobeIcon, MailIcon, SearchIcon, UsersIcon, WalletIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AdminShell, Panel, usd } from "@/components/admin/AdminShell";
import { EmptyState } from "@/components/EmptyState";
import { TablePagination, usePaged } from "@/components/TablePagination";
import { useStore } from "@/lib/store";

export function AdminCustomers() {
  const orders = useStore((s) => s.orders);
  const [query, setQuery] = useState("");
  const customers = Object.values(
    orders.reduce<Record<string, { name: string; email: string; country: string; orders: number; spent: number; last: string; lastId: string }>>((acc, o) => {
      const c = (acc[o.email] ??= { name: o.customer, email: o.email, country: o.country, orders: 0, spent: 0, last: o.date, lastId: o.id });
      c.orders += 1;
      c.spent += o.totalUsd;
      if (o.date >= c.last) {
        c.last = o.date;
        c.lastId = o.id;
      }
      return acc;
    }, {}),
  ).sort((a, b) => b.spent - a.spent);
  const q = query.trim().toLowerCase();
  const rows = customers.filter((c) => !q || [c.name, c.email, c.country].some((v) => v.toLowerCase().includes(q)));
  const paged = usePaged(rows, 5, q);
  const countries = new Set(customers.map((c) => c.country)).size;
  const spent = customers.reduce((s, c) => s + c.spent, 0);

  const stats = [
    { label: "Customers", value: String(customers.length), icon: UsersIcon, tint: "bg-blue-500/10 text-blue-600" },
    { label: "Countries", value: String(countries), icon: GlobeIcon, tint: "bg-violet-500/10 text-violet-600" },
    { label: "Average spend", value: customers.length ? usd(spent / customers.length) : "-", icon: WalletIcon, tint: "bg-amber-500/15 text-amber-700" },
  ];

  return (
    <AdminShell active="customers" title="Customers" description="Everyone who has ordered, sorted by total spend.">
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="flex items-center gap-4 rounded-3xl bg-card p-5 ring-1 ring-foreground/10">
            <span className={`flex size-11 items-center justify-center rounded-2xl ${s.tint}`}>
              <s.icon className="size-5" />
            </span>
            <div>
              <p className="text-sm text-muted-foreground">{s.label}</p>
              <p className="font-heading text-2xl font-semibold">{s.value}</p>
            </div>
          </div>
        ))}
      </div>
      <Panel
        title="All customers"
        action={
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, email, country" aria-label="Search customers" className="h-10 w-64 pl-9" />
          </div>
        }
      >
        {rows.length ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Country</TableHead>
                <TableHead className="text-right">Orders</TableHead>
                <TableHead>Last order</TableHead>
                <TableHead className="text-right">Total spent</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.rows.map((c) => (
                <TableRow key={c.email}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-amber-200 to-amber-500 text-sm font-semibold text-slate-950">
                        {c.name.charAt(0)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-medium">{c.name}</p>
                        <a href={`mailto:${c.email}`} className="flex cursor-pointer items-center gap-1 text-xs text-muted-foreground hover:text-primary">
                          <MailIcon className="size-3" /> {c.email}
                        </a>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{c.country}</TableCell>
                  <TableCell className="text-right tabular-nums">{c.orders}</TableCell>
                  <TableCell>
                    <a href={`/admin/orders/view?id=${c.lastId}`} className="cursor-pointer text-primary hover:underline">
                      {c.lastId}
                    </a>{" "}
                    <span className="text-muted-foreground">· {c.last}</span>
                  </TableCell>
                  <TableCell className="text-right font-medium tabular-nums">{usd(c.spent)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : null}
        {rows.length ? (
          <TablePagination paged={paged} label="customers" />
        ) : (
          <EmptyState
            size="sm"
            icon={UsersIcon}
            title={customers.length ? "No customers match" : "No customers yet"}
            description={customers.length ? "Try a different search." : "Customers are listed here after their first order, with their country and total spent."}
            tone="from-emerald-300 via-teal-600 to-slate-900"
          />
        )}
      </Panel>
    </AdminShell>
  );
}
