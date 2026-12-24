import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BadgeCheckIcon,
  LockIcon,
  MapPinIcon,
  ShieldCheckIcon,
  ShoppingBagIcon,
  Trash2Icon,
  TruckIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { CheckoutSteps } from "@/components/CheckoutSteps";
import { EmptyState } from "@/components/EmptyState";
import { GemCard } from "@/components/GemCard";
import { GemVisual } from "@/components/GemVisual";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { cn } from "@/lib/utils";
import { gemAlt } from "@/lib/gems";
import { addToCart, formatPrice, removeFromCart, usePrice, useStore } from "@/lib/store";

export function CartPage() {
  const cart = useStore((s) => s.cart);
  const inventory = useStore((s) => s.inventory);
  const currency = useStore((s) => s.currency);
  const user = useStore((s) => s.user);
  const rate = useStore((s) => s.rate);
  const price = usePrice();
  const items = inventory.filter((g) => cart.includes(g.slug));
  const total = items.reduce((s, g) => s + g.priceUsd, 0);
  const suggestions = inventory.filter((g) => g.status === "available" && !cart.includes(g.slug)).slice(0, 4);

  if (!items.length) {
    return (
      <div className="flex flex-col gap-16">
        <EmptyState
          icon={ShoppingBagIcon}
          title="Your cart is empty"
          description="Each gem is one of a kind. When you find the one, add it here before someone else does."
        >
          <a href="/shop" className={cn(buttonVariants({ size: "lg", className: "h-11 px-6" }))}>
            Browse gems <ArrowRightIcon />
          </a>
          <a href="/shop?treatment=Unheated" className={cn(buttonVariants({ variant: "outline", size: "lg", className: "h-11 px-6" }))}>
            Unheated collection
          </a>
        </EmptyState>
        {suggestions.length > 0 && (
          <section>
            <h2 className="mb-6 font-heading text-2xl font-semibold tracking-tight">Popular right now</h2>
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {suggestions.map((g) => (
                <GemCard key={g.slug} gem={g} />
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <CheckoutSteps current={0} />

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_24rem]">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">{items.length}</span> certified gem{items.length > 1 ? "s" : ""} in your cart
            </p>
            <a href="/shop" className={cn(buttonVariants({ variant: "outline", size: "lg", className: "h-10 px-4" }))}>
              <ArrowLeftIcon /> Continue shopping
            </a>
          </div>
          {items.map((g) => (
            <div key={g.slug} className="group flex gap-4 rounded-3xl bg-card p-3 ring-1 ring-foreground/10 transition hover:shadow-lg sm:gap-6 sm:p-4">
              <a href={`/gems/${g.slug}`} className="shrink-0 cursor-pointer overflow-hidden rounded-2xl bg-muted/40">
                <GemVisual tone={g.tone} cut={g.cut} label={gemAlt(g)} className="size-24 transition duration-500 group-hover:scale-110 sm:size-32" />
              </a>
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="flex items-center gap-1 text-[11px] font-semibold tracking-[0.18em] text-primary uppercase">
                      {g.type}
                      <span className="text-muted-foreground/50">·</span>
                      <span className="flex items-center gap-0.5 font-medium tracking-normal text-muted-foreground normal-case">
                        <MapPinIcon className="size-3" /> {g.origin.split(",")[0]}
                      </span>
                    </p>
                    <a href={`/gems/${g.slug}`} className="font-heading text-lg font-semibold hover:text-primary">
                      {g.name}
                    </a>
                  </div>
                  <span className="font-heading text-lg font-semibold whitespace-nowrap">{price(g.priceUsd)}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Badge className="gap-1 bg-slate-950 text-white">
                    <BadgeCheckIcon className="text-amber-300" /> {g.certificate.lab}
                  </Badge>
                  {[`${g.carat} ct`, g.cut, g.treatment].map((s) => (
                    <span key={s} className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                      {s}
                    </span>
                  ))}
                </div>
                <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                  <span className="text-xs text-muted-foreground">Report {g.certificate.number} · One of a kind</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => {
                      removeFromCart(g.slug);
                      toast(`${g.name} removed`, { action: { label: "Undo", onClick: () => addToCart(g.slug) } });
                    }}
                  >
                    <Trash2Icon /> Remove
                  </Button>
                </div>
              </div>
            </div>
          ))}

          <div className="mt-2 grid gap-3 sm:grid-cols-3">
            {[
              { icon: BadgeCheckIcon, title: "Lab certified", text: "Original report ships with every gem", tint: "bg-blue-500/10 text-blue-600" },
              { icon: TruckIcon, title: "Insured delivery", text: "Tracked DHL / FedEx worldwide", tint: "bg-violet-500/10 text-violet-600" },
              { icon: ShieldCheckIcon, title: "Secure payment", text: "Card details never reach our servers", tint: "bg-emerald-500/10 text-emerald-600" },
            ].map((t) => (
              <div key={t.title} className="flex items-start gap-3 rounded-2xl bg-muted/40 p-4 ring-1 ring-foreground/5">
                <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", t.tint)}>
                  <t.icon className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-medium">{t.title}</p>
                  <p className="text-xs text-muted-foreground">{t.text}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="relative isolate flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-3xl bg-slate-950 p-6 text-white">
            <div className="absolute -right-10 -bottom-16 -z-10 size-48 rounded-full bg-emerald-500/25 blur-3xl" />
            <div className="flex items-center gap-4">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-white/10 text-amber-300">
                <WhatsAppIcon className="size-6" />
              </span>
              <div>
                <p className="font-heading text-lg font-semibold">Need help choosing?</p>
                <p className="text-sm text-slate-400">Ask for a daylight video or more photos before you buy.</p>
              </div>
            </div>
            <a
              href="https://wa.me/94770000000"
              className={cn(buttonVariants({ size: "lg", className: "h-11 bg-amber-300 px-5 text-slate-950 hover:bg-amber-200" }))}
            >
              <WhatsAppIcon className="fill-slate-950" /> Chat on WhatsApp
            </a>
          </div>
        </div>

        <Card className="gap-0 overflow-hidden rounded-3xl py-0 shadow-xl shadow-slate-950/5 lg:sticky lg:top-28">
          <CardHeader className="relative isolate overflow-hidden bg-slate-950 py-5 text-white">
            <div className="absolute -top-16 -right-10 -z-10 size-40 rounded-full bg-blue-600/40 blur-3xl" />
            <CardTitle className="text-lg text-white">Order summary</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 py-5">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal ({items.length})</span>
              <span>{price(total)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Insured shipping</span>
              <span className="font-medium text-emerald-700">Free</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Lab certificate</span>
              <span className="font-medium text-emerald-700">Included</span>
            </div>
            <Separator className="my-2" />
            <div className="flex items-end justify-between">
              <span className="font-medium">Total</span>
              <div className="text-right">
                <p className="font-heading text-2xl font-semibold">{price(total)}</p>
                <p className="text-xs text-muted-foreground">≈ {formatPrice(total, currency === "USD" ? "LKR" : "USD", rate)}</p>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex-col gap-3 border-t bg-muted/30 py-5">
            <a
              href={user ? "/checkout" : `/account?next=${encodeURIComponent("/checkout")}`}
              className={cn(buttonVariants({ size: "lg", className: "h-12 w-full text-base shadow-lg shadow-primary/25" }))}
            >
              <LockIcon /> {user ? "Secure checkout" : "Sign in to checkout"}
            </a>
            <p className="text-center text-xs text-muted-foreground">
              {user ? `Signed in as ${user.email}` : "A customer account is required to place an order."}
            </p>
            <ul className="grid w-full grid-cols-2 gap-2 text-xs text-muted-foreground">
              <li className="flex items-center gap-1.5">
                <ShieldCheckIcon className="size-3.5 text-primary" /> PCI-DSS payments
              </li>
              <li className="flex items-center gap-1.5">
                <TruckIcon className="size-3.5 text-primary" /> Tracked delivery
              </li>
            </ul>
          </CardFooter>
        </Card>
      </div>

      {suggestions.length > 0 && (
        <section className="mt-12">
          <p className="mb-2 text-xs font-semibold tracking-[0.25em] text-primary uppercase">Complete the collection</p>
          <h2 className="mb-6 font-heading text-3xl font-semibold tracking-tight">You may also like</h2>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {suggestions.map((g) => (
              <GemCard key={g.slug} gem={g} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
