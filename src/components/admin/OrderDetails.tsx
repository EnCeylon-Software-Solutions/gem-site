import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  CheckCircle2Icon,
  ClockIcon,
  CreditCardIcon,
  MailIcon,
  MapPinIcon,
  PackageIcon,
  PhoneIcon,
  PrinterIcon,
  SaveIcon,
  SearchXIcon,
  StoreIcon,
  TruckIcon,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { AdminShell, OrderStatusBadge, Panel, usd } from "@/components/admin/AdminShell";
import { EmptyState } from "@/components/EmptyState";
import { GemVisual } from "@/components/GemVisual";
import { cn } from "@/lib/utils";
import { ORDER_STATUSES, gemAlt, type OrderStatus } from "@/lib/gems";
import { formatPrice, setState, useStore } from "@/lib/store";

const steps: { status: OrderStatus; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { status: "pending", label: "Placed", icon: ClockIcon },
  { status: "paid", label: "Paid", icon: CreditCardIcon },
  { status: "packed", label: "Packed", icon: PackageIcon },
  { status: "shipped", label: "Shipped", icon: TruckIcon },
  { status: "delivered", label: "Delivered", icon: CheckCircle2Icon },
];

/** /admin/orders/view?id=NG-1042 */
export function OrderDetails() {
  const orders = useStore((s) => s.orders);
  const inventory = useStore((s) => s.inventory);
  const rates = useStore((s) => s.rates);
  const [id, setId] = useState<string | null | undefined>(undefined);
  const [status, setStatus] = useState<OrderStatus>("paid");
  const [tracking, setTracking] = useState("");

  useEffect(() => setId(new URLSearchParams(window.location.search).get("id")), []);
  const order = orders.find((o) => o.id === id);

  useEffect(() => {
    if (order) {
      setStatus(order.status);
      setTracking(order.tracking);
    }
    // Only when a different order loads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order?.id]);

  if (id === undefined) return <AdminShell active="orders" title="Order" back={{ href: "/admin/orders", label: "Orders" }}>{null}</AdminShell>;

  if (!order) {
    return (
      <AdminShell active="orders" title="Order not found" back={{ href: "/admin/orders", label: "Orders" }}>
        <EmptyState icon={SearchXIcon} title={`We couldn't find order ${id ?? ""}`} description="Check the order number, or go back to the order list.">
          <a href="/admin/orders" className={cn(buttonVariants({ size: "lg", className: "h-10 px-5" }))}>
            Back to orders
          </a>
        </EmptyState>
      </AdminShell>
    );
  }

  const current = ORDER_STATUSES.indexOf(order.status);
  const dirty = status !== order.status || tracking !== order.tracking;
  const save = () => {
    setState((s) => ({ orders: s.orders.map((o) => (o.id === order.id ? { ...o, status, tracking } : o)) }));
    toast.success(`${order.id} updated`, { description: `${order.customer} has been emailed the new status (demo).` });
  };
  const paidIn = order.currency === "USD" ? usd(order.totalUsd) : formatPrice(order.totalUsd, order.currency, rates);

  return (
    <AdminShell
      active="orders"
      title={`Order ${order.id}`}
      description={`Placed on ${new Date(order.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}`}
      back={{ href: "/admin/orders", label: "Orders" }}
      actions={
        <>
          <OrderStatusBadge status={order.status} />
          <a href={`mailto:${order.email}?subject=${encodeURIComponent(`Your order ${order.id}`)}`} className={cn(buttonVariants({ variant: "outline" }))}>
            <MailIcon /> Email customer
          </a>
          <Button variant="outline" onClick={() => window.print()}>
            <PrinterIcon /> Packing slip
          </Button>
        </>
      }
    >
      <div className="grid items-start gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="flex flex-col gap-6">
          <Panel title="Progress">
            <ol className="grid grid-cols-5 gap-2">
              {steps.map((s, i) => {
                const done = i <= current;
                return (
                  <li key={s.status} className="relative flex flex-col items-center gap-2 text-center">
                    {i > 0 && <span className={cn("absolute top-5 right-1/2 -z-0 h-0.5 w-full", i <= current ? "bg-primary" : "bg-border")} />}
                    <span
                      className={cn(
                        "relative flex size-10 items-center justify-center rounded-full ring-4 ring-card transition",
                        i === current ? "bg-primary text-amber-300 ring-4 ring-primary/15" : done ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                      )}
                    >
                      <s.icon className="size-4" />
                    </span>
                    <span className={cn("text-xs sm:text-sm", done ? "font-medium" : "text-muted-foreground")}>{s.label}</span>
                  </li>
                );
              })}
            </ol>
          </Panel>

          <Panel title="Update order" description="The customer gets an email each time you save a new status.">
            <div className="grid gap-4 sm:grid-cols-[12rem_1fr_auto] sm:items-end">
              <div className="flex flex-col gap-2">
                <Label>Status</Label>
                <Select value={status} onValueChange={(v) => setStatus(v as OrderStatus)}>
                  <SelectTrigger className="h-10 w-full capitalize data-[size=default]:h-10" aria-label="Order status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ORDER_STATUSES.map((s) => (
                      <SelectItem key={s} value={s} className="capitalize">
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="tracking">Tracking number</Label>
                <div className="relative">
                  <TruckIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input id="tracking" className="h-10 pl-9" placeholder="e.g. DHL 1234 5678 90" value={tracking} onChange={(e) => setTracking(e.target.value)} />
                </div>
              </div>
              <Button size="lg" className="h-10 px-5" disabled={!dirty} onClick={save}>
                <SaveIcon /> Save
              </Button>
            </div>
          </Panel>

          <Panel title={`Items (${order.items.length})`}>
            <div className="flex flex-col divide-y">
              {order.items.map((it) => {
                const gem = inventory.find((g) => g.slug === it.slug);
                return (
                  <div key={it.slug} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                    {gem ? (
                      <GemVisual image={gem.image} tone={gem.tone} cut={gem.cut} label={gemAlt(gem)} className="size-16 shrink-0 rounded-lg" />
                    ) : (
                      <span className="flex size-16 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                        <PackageIcon className="size-5" />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{it.name}</p>
                      {gem && (
                        <p className="text-sm text-muted-foreground">
                          {gem.certificate.lab} {gem.certificate.number} · {gem.treatment} · {gem.origin.split(",")[0]}
                        </p>
                      )}
                    </div>
                    <span className="font-medium tabular-nums">{usd(it.priceUsd)}</span>
                  </div>
                );
              })}
            </div>
          </Panel>
        </div>

        <div className="flex flex-col gap-6">
          <Panel title="Customer">
            <div className="flex items-center gap-3">
              <span className="flex size-12 items-center justify-center rounded-lg bg-primary font-heading text-lg font-semibold text-amber-300">
                {order.customer.charAt(0)}
              </span>
              <div className="min-w-0">
                <p className="truncate font-medium">{order.customer}</p>
                <p className="text-sm text-muted-foreground">{order.country}</p>
              </div>
            </div>
            <Separator className="my-4" />
            <ul className="flex flex-col gap-3 text-sm">
              <li className="flex items-center gap-2">
                <MailIcon className="size-4 text-muted-foreground" />
                <a href={`mailto:${order.email}`} className="cursor-pointer truncate hover:text-primary hover:underline">
                  {order.email}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <PhoneIcon className="size-4 text-muted-foreground" /> {order.phone || <span className="text-muted-foreground">Not provided</span>}
              </li>
            </ul>
          </Panel>

          <Panel title="Delivery">
            <div className="flex items-start gap-3 text-sm">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                {order.delivery === "pickup" ? <StoreIcon className="size-5" /> : <TruckIcon className="size-5" />}
              </span>
              <div>
                <p className="font-medium">{order.delivery === "pickup" ? "Showroom pickup" : "Insured courier"}</p>
                <p className="flex items-start gap-1 text-muted-foreground">
                  <MapPinIcon className="mt-0.5 size-3.5 shrink-0" />
                  {order.delivery === "pickup" ? "Antananarivo showroom" : order.address ? `${order.address}, ${order.country}` : "Address not provided"}
                </p>
                {order.tracking && <p className="mt-2 rounded-lg bg-muted px-2 py-1 font-mono text-xs">{order.tracking}</p>}
              </div>
            </div>
          </Panel>

          <Panel title="Payment">
            <div className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="tabular-nums">{usd(order.totalUsd)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span className="font-medium text-emerald-700">Free</span>
              </div>
              <Separator className="my-2" />
              <div className="flex items-end justify-between">
                <span className="font-medium">Total</span>
                <span className="font-heading text-2xl font-semibold tabular-nums">{usd(order.totalUsd)}</span>
              </div>
              <div className="mt-3 flex items-center gap-3 rounded-xl bg-linear-to-br from-slate-50 to-blue-50/70 ring-1 ring-slate-900/5 p-3">
                <CreditCardIcon className="size-5 text-primary" />
                <span className="flex-1">
                  <span className="block text-sm font-medium">{order.status === "pending" ? "Awaiting payment" : "Paid by card"}</span>
                  <span className="block text-xs text-muted-foreground">Charged {paidIn} via Stripe</span>
                </span>
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </AdminShell>
  );
}
