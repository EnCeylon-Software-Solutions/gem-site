import type { ComponentType } from "react";
import { BellIcon, CheckCheckIcon, ClockIcon, GemIcon, ShoppingBagIcon, TruckIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { usd } from "@/components/admin/AdminShell";
import { go } from "@/components/GemSearch";
import type { Gem, Order } from "@/lib/gems";
import { cn } from "@/lib/utils";
import { setState, useStore } from "@/lib/store";

type Notification = {
  /** Includes the status, so an order that moves on raises a fresh notification. */
  id: string;
  title: string;
  text: string;
  href: string;
  date?: string;
  icon: ComponentType<{ className?: string }>;
  tint: string;
};

/** Things the owner needs to act on, built from the current orders and inventory. */
function buildNotifications(orders: Order[], inventory: Gem[]): Notification[] {
  const fromOrders = orders.flatMap((o): Notification[] => {
    const href = `/admin/orders/view?id=${o.id}`;
    if (o.status === "paid")
      return [{ id: `paid-${o.id}`, title: `New order ${o.id}`, text: `${o.customer} · ${o.country} · ${usd(o.totalUsd)}. Ready to pack.`, href, date: o.date, icon: ShoppingBagIcon, tint: "bg-blue-500/10 text-blue-700" }];
    if (o.status === "packed")
      return [{ id: `packed-${o.id}`, title: `Ready to ship: ${o.id}`, text: `Packed for ${o.customer}. Add tracking and mark it shipped.`, href, date: o.date, icon: TruckIcon, tint: "bg-amber-500/15 text-amber-800" }];
    if (o.status === "pending")
      return [{ id: `pending-${o.id}`, title: `Awaiting payment: ${o.id}`, text: `${o.customer} hasn't completed payment yet.`, href, date: o.date, icon: ClockIcon, tint: "bg-slate-500/10 text-slate-700" }];
    return [];
  });
  const fromGems = inventory
    .filter((g) => g.status === "reserved")
    .map((g): Notification => ({
      id: `reserved-${g.slug}`,
      title: `${g.name} ${g.carat} ct is reserved`,
      text: "Follow up with the buyer, or release it back to the store.",
      href: `/admin/products/edit?slug=${g.slug}`,
      icon: GemIcon,
      tint: "bg-violet-500/10 text-violet-700",
    }));
  return [...fromOrders.sort((a, b) => (b.date ?? "").localeCompare(a.date ?? "")), ...fromGems];
}

const shortDate = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export function AdminNotifications() {
  const orders = useStore((s) => s.orders);
  const inventory = useStore((s) => s.inventory);
  const read = useStore((s) => s.readNotifications);
  const items = buildNotifications(orders, inventory);
  const unread = items.filter((n) => !read.includes(n.id));

  const markRead = (ids: string[]) => setState((s) => ({ readNotifications: [...new Set([...s.readNotifications, ...ids])] }));

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="outline" size="icon" className="relative size-10 bg-background" aria-label={`Notifications, ${unread.length} unread`} />}
      >
        <BellIcon />
        {unread.length > 0 && (
          <Badge className="absolute -top-1.5 -right-1.5 h-5 min-w-5 px-1 text-[10px] tabular-nums">{unread.length > 9 ? "9+" : unread.length}</Badge>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-[min(24rem,calc(100vw-2rem))] p-0">
        <div className="flex items-center justify-between gap-2 px-4 py-3">
          <div>
            <p className="font-heading font-semibold">Notifications</p>
            <p className="text-xs text-muted-foreground">{unread.length ? `${unread.length} unread` : "You're all caught up"}</p>
          </div>
          {unread.length > 0 && (
            <Button variant="ghost" size="sm" className="text-primary" onClick={() => markRead(items.map((n) => n.id))}>
              <CheckCheckIcon /> Mark all read
            </Button>
          )}
        </div>
        <DropdownMenuSeparator className="my-0" />
        {items.length ? (
          <DropdownMenuGroup className="max-h-96 overflow-y-auto p-1">
            {items.map((n) => {
              const isUnread = !read.includes(n.id);
              return (
                <DropdownMenuItem
                  key={n.id}
                  onClick={() => {
                    markRead([n.id]);
                    go(n.href);
                  }}
                  className="items-start gap-3 rounded-lg px-3 py-3"
                >
                  <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg", n.tint)}>
                    <n.icon className="size-4" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className={cn("text-sm", isUnread ? "font-semibold" : "font-medium text-foreground/80")}>{n.title}</span>
                    <span className="text-xs text-muted-foreground">{n.text}</span>
                    {n.date && <span className="text-[11px] text-muted-foreground">{shortDate(n.date)}</span>}
                  </span>
                  {isUnread && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" aria-label="Unread" />}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuGroup>
        ) : (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">No notifications right now.</p>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
