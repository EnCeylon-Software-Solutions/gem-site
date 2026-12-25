import { ArrowDownRightIcon, ArrowRightIcon, ArrowUpRightIcon, DollarSignIcon, GemIcon, PackageIcon, ReceiptIcon, TruckIcon } from "lucide-react";
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts";
import { buttonVariants } from "@/components/ui/button";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AdminShell, OrderStatusBadge, Panel, usd } from "@/components/admin/AdminShell";
import { TablePagination, usePaged } from "@/components/TablePagination";
import { cn } from "@/lib/utils";
import { GEM_TYPES, ORDER_STATUSES, monthlySales } from "@/lib/gems";
import { useStore } from "@/lib/store";

// Every chart here is a single series, so one hue from the theme's chart ramp is enough (no legend needed).
const revenueConfig = { revenue: { label: "Revenue", color: "var(--chart-3)" } } satisfies ChartConfig;
const countConfig = { count: { label: "Orders", color: "var(--chart-3)" } } satisfies ChartConfig;
const valueConfig = { value: { label: "Stock value", color: "var(--chart-3)" } } satisfies ChartConfig;

function Kpi({
  label,
  value,
  change,
  icon: Icon,
  tint,
}: {
  label: string;
  value: string;
  change?: number;
  icon: React.ComponentType<{ className?: string }>;
  tint: string;
}) {
  const up = (change ?? 0) >= 0;
  return (
    <div className="flex flex-col gap-3 rounded-xl bg-card p-5 ring-1 ring-foreground/10">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className={cn("flex size-9 items-center justify-center rounded-lg", tint)}>
          <Icon className="size-4" />
        </span>
      </div>
      <span className="font-heading text-3xl font-semibold tracking-tight">{value}</span>
      {change !== undefined && (
        <span className="flex items-center gap-1 text-xs">
          <span className={cn("flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-medium", up ? "bg-emerald-500/10 text-emerald-700" : "bg-red-500/10 text-red-700")}>
            {up ? <ArrowUpRightIcon className="size-3" /> : <ArrowDownRightIcon className="size-3" />}
            {Math.abs(change).toFixed(0)}%
          </span>
          <span className="text-muted-foreground">vs. last month</span>
        </span>
      )}
    </div>
  );
}

export function AdminAnalytics() {
  const inventory = useStore((s) => s.inventory);
  const orders = useStore((s) => s.orders);

  const revenue = monthlySales.reduce((s, m) => s + m.revenue, 0);
  const orderCount = monthlySales.reduce((s, m) => s + m.orders, 0);
  const [prev, last] = monthlySales.slice(-2);
  const pct = (a: number, b: number) => ((a - b) / b) * 100;
  const available = inventory.filter((g) => g.status === "available");
  const toShip = orders.filter((o) => o.status === "paid" || o.status === "packed");
  const months = usePaged(monthlySales, 5);

  const byStatus = ORDER_STATUSES.map((status) => ({ status: status[0].toUpperCase() + status.slice(1), count: orders.filter((o) => o.status === status).length }));
  const byType = GEM_TYPES.map((type) => ({ type, value: available.filter((g) => g.type === type).reduce((s, g) => s + g.priceUsd, 0) }))
    .filter((t) => t.value > 0)
    .sort((a, b) => b.value - a.value);

  return (
    <AdminShell active="analytics" title="Analytics" description="Sales and stock at a glance, July to December 2026.">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Revenue (6 months)" value={usd(revenue)} change={pct(last.revenue, prev.revenue)} icon={DollarSignIcon} tint="bg-blue-500/10 text-blue-600" />
        <Kpi label="Orders (6 months)" value={String(orderCount)} change={pct(last.orders, prev.orders)} icon={ReceiptIcon} tint="bg-violet-500/10 text-violet-600" />
        <Kpi label="Average order value" value={usd(revenue / orderCount)} icon={GemIcon} tint="bg-amber-500/15 text-amber-700" />
        <Kpi label="Gems available" value={`${available.length} / ${inventory.length}`} icon={PackageIcon} tint="bg-emerald-500/10 text-emerald-600" />
      </div>

      {toShip.length > 0 && (
        <a
          href="/admin/orders?status=paid"
          className="group flex cursor-pointer flex-wrap items-center gap-4 rounded-xl bg-amber-50 p-5 ring-1 ring-amber-200 transition hover:shadow-xl hover:shadow-amber-900/5"
        >
          <span className="flex size-11 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
            <TruckIcon className="size-5" />
          </span>
          <span className="flex-1">
            <span className="block font-medium">
              {toShip.length} order{toShip.length > 1 ? "s" : ""} waiting to ship
            </span>
            <span className="block text-sm text-muted-foreground">Paid or packed, but not handed to the courier yet.</span>
          </span>
          <span className="flex items-center gap-1 text-sm font-medium text-amber-800">
            Review orders <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </a>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel title="Revenue by month" description="USD, all orders">
          <Tabs defaultValue="chart">
            <TabsList className="mb-4">
              <TabsTrigger value="chart">Chart</TabsTrigger>
              <TabsTrigger value="table">Table</TabsTrigger>
            </TabsList>
            <TabsContent value="chart">
              <ChartContainer config={revenueConfig} className="aspect-auto h-72 w-full">
                <BarChart data={monthlySales} margin={{ top: 24, left: 4, right: 4 }} accessibilityLayer>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} width={56} tickFormatter={(v: number) => `$${v / 1000}k`} />
                  <ChartTooltip cursor={false} content={<ChartTooltipContent formatter={(v) => usd(Number(v))} />} />
                  <Bar dataKey="revenue" fill="var(--color-revenue)" radius={[4, 4, 0, 0]} maxBarSize={44}>
                    <LabelList dataKey="revenue" position="top" className="fill-muted-foreground" fontSize={11} formatter={(v) => `$${(Number(v) / 1000).toFixed(1)}k`} />
                  </Bar>
                </BarChart>
              </ChartContainer>
            </TabsContent>
            <TabsContent value="table">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Month</TableHead>
                    <TableHead className="text-right">Orders</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {months.rows.map((m) => (
                    <TableRow key={m.month}>
                      <TableCell>{m.month} 2026</TableCell>
                      <TableCell className="text-right tabular-nums">{m.orders}</TableCell>
                      <TableCell className="text-right tabular-nums">{usd(m.revenue)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <TablePagination paged={months} label="months" />
            </TabsContent>
          </Tabs>
        </Panel>

        <Panel title="Orders by status" description={`${orders.length} orders in the system`}>
          <ChartContainer config={countConfig} className="aspect-auto h-64 w-full">
            <BarChart data={byStatus} layout="vertical" margin={{ left: 4, right: 28 }} accessibilityLayer>
              <XAxis type="number" hide allowDecimals={false} />
              <YAxis type="category" dataKey="status" tickLine={false} axisLine={false} width={76} />
              <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
              <Bar dataKey="count" fill="var(--color-count)" radius={[0, 4, 4, 0]} maxBarSize={22}>
                <LabelList dataKey="count" position="right" className="fill-foreground" fontSize={12} />
              </Bar>
            </BarChart>
          </ChartContainer>
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_1.6fr]">
        <Panel title="Stock value by gem type" description="Available gems only, USD">
          <ChartContainer config={valueConfig} className="aspect-auto h-64 w-full">
            <BarChart data={byType} layout="vertical" margin={{ left: 4, right: 52 }} accessibilityLayer>
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="type" tickLine={false} axisLine={false} width={86} />
              <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel formatter={(v) => usd(Number(v))} />} />
              <Bar dataKey="value" fill="var(--color-value)" radius={[0, 4, 4, 0]} maxBarSize={20}>
                <LabelList dataKey="value" position="right" className="fill-foreground" fontSize={11} formatter={(v) => `$${(Number(v) / 1000).toFixed(1)}k`} />
              </Bar>
            </BarChart>
          </ChartContainer>
        </Panel>

        <Panel
          title="Recent orders"
          action={
            <a href="/admin/orders" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
              All orders <ArrowRightIcon />
            </a>
          }
        >
          <div className="flex flex-col divide-y">
            {orders.slice(0, 5).map((o) => (
              <a key={o.id} href={`/admin/orders/view?id=${o.id}`} className="flex cursor-pointer items-center gap-4 py-3 transition-colors first:pt-0 last:pb-0 hover:text-primary">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted font-heading text-sm font-semibold">{o.customer.charAt(0)}</span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-medium">{o.customer}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {o.id} · {o.items.map((i) => i.name).join(", ")}
                  </span>
                </span>
                <OrderStatusBadge status={o.status} />
                <span className="w-20 text-right font-medium tabular-nums">{usd(o.totalUsd)}</span>
              </a>
            ))}
          </div>
        </Panel>
      </div>
    </AdminShell>
  );
}
