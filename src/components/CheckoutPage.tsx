import { useEffect, useState, type FormEvent } from "react";
import type * as React from "react";
import {
  ArrowRightIcon,
  Building2Icon,
  ClipboardListIcon,
  ClockIcon,
  CreditCardIcon,
  GlobeIcon,
  HomeIcon,
  LockIcon,
  LogInIcon,
  MailIcon,
  MailboxIcon,
  MapPinIcon,
  PencilIcon,
  PhoneIcon,
  ShieldCheckIcon,
  ShoppingBagIcon,
  StoreIcon,
  TruckIcon,
  UserIcon,
  UserPlusIcon,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { CheckoutSteps } from "@/components/CheckoutSteps";
import { EmptyState } from "@/components/EmptyState";
import { GemVisual } from "@/components/GemVisual";
import { StripeCardForm } from "@/components/StripeCardForm";
import { gemAlt, type Order } from "@/lib/gems";
import { setState, usePrice, useStore, type CheckoutDetails } from "@/lib/store";

const COUNTRIES = ["Sri Lanka", "United States", "United Kingdom", "Germany", "Switzerland", "Japan", "Australia", "United Arab Emirates", "Singapore", "Other"];

/** Numbered checkout section card. */
function Section({
  n,
  icon: Icon,
  title,
  description,
  children,
}: {
  n: number;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl bg-card p-5 ring-1 ring-foreground/10 sm:p-7">
      <div className="mb-6 flex items-center gap-4">
        <span className="relative flex size-11 shrink-0 items-center justify-center rounded-2xl bg-slate-950 text-amber-300">
          <Icon className="size-5" />
          <span className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground ring-2 ring-card">
            {n}
          </span>
        </span>
        <div>
          <h2 className="font-heading text-lg font-semibold">{title}</h2>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

/** Label + input with a leading icon. */
function IconField({ id, label, icon, children }: { id: string; label: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground [&_svg]:size-4">{icon}</span>
        {children}
      </div>
    </div>
  );
}

const blankDetails: CheckoutDetails = {
  name: "",
  email: "",
  phone: "",
  delivery: "courier",
  address: "",
  city: "",
  postcode: "",
  country: "Sri Lanka",
};

function NothingToCheckOut() {
  return (
    <EmptyState
      icon={ShoppingBagIcon}
      title="Nothing to check out yet"
      description="Your cart is empty. Find a certified gem you love, then come back here to complete your order."
    >
      <a href="/shop" className={cn(buttonVariants({ size: "lg", className: "h-11 px-6" }))}>
        Browse gems <ArrowRightIcon />
      </a>
      <a href="/cart" className={cn(buttonVariants({ variant: "outline", size: "lg", className: "h-11 px-6" }))}>
        View cart
      </a>
    </EmptyState>
  );
}

function SignInRequired() {
  const next = encodeURIComponent("/checkout");
  return (
    <div className="relative isolate mx-auto flex max-w-lg flex-col items-center gap-4 overflow-hidden rounded-3xl bg-card px-6 py-14 text-center shadow-xl shadow-slate-950/5 ring-1 ring-foreground/10">
      <div className="absolute -top-24 left-1/2 -z-10 size-64 -translate-x-1/2 rounded-full bg-primary/15 blur-3xl" />
      <span className="flex size-16 items-center justify-center rounded-2xl bg-slate-950 text-amber-300 shadow-xl">
        <LockIcon className="size-7" />
      </span>
      <h2 className="font-heading text-2xl font-semibold">Sign in to check out</h2>
      <p className="max-w-sm text-muted-foreground">
        For your security, gems can only be purchased from a customer account. Your cart is saved and you'll come straight back here.
      </p>
      <div className="mt-2 flex w-full flex-col gap-2 sm:flex-row sm:justify-center">
        <a href={`/account?next=${next}`} className={cn(buttonVariants({ size: "lg", className: "h-11 px-6" }))}>
          <LogInIcon /> Sign in
        </a>
        <a href={`/account?next=${next}&tab=register`} className={cn(buttonVariants({ variant: "outline", size: "lg", className: "h-11 px-6" }))}>
          <UserPlusIcon /> Create account
        </a>
      </div>
      <a href="/cart" className="mt-2 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
        Back to cart
      </a>
    </div>
  );
}

export function CheckoutPage() {
  const cart = useStore((s) => s.cart);
  const inventory = useStore((s) => s.inventory);
  const user = useStore((s) => s.user);
  const saved = useStore((s) => s.checkout);
  const settings = useStore((s) => s.settings);
  const price = usePrice();
  const items = inventory.filter((g) => cart.includes(g.slug));
  const total = items.reduce((s, g) => s + g.priceUsd, 0);

  const [form, setForm] = useState<CheckoutDetails>(blankDetails);
  const set = (p: Partial<CheckoutDetails>) => setForm((f) => ({ ...f, ...p }));
  const delivery = form.delivery;

  // Restore details saved earlier (e.g. coming back from /payment), else start from the account.
  useEffect(() => {
    if (saved) setForm(saved);
    else if (user) setForm((f) => ({ ...f, name: f.name || user.name, email: f.email || user.email }));
  }, [user, saved]);

  // Only offer the delivery options switched on in the admin settings.
  useEffect(() => {
    if (form.delivery === "courier" && !settings.courier && settings.pickup) set({ delivery: "pickup" });
    if (form.delivery === "pickup" && !settings.pickup && settings.courier) set({ delivery: "courier" });
  }, [settings.courier, settings.pickup, form.delivery]);

  if (!items.length) return <NothingToCheckOut />;

  // Checkout is for signed-in customers only.
  if (!user) return <SignInRequired />;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setState({ checkout: form });
    window.location.href = "/payment";
  };

  return (
    <div className="flex flex-col gap-8">
      <CheckoutSteps current={1} />
    <form onSubmit={submit} className="grid items-start gap-8 lg:grid-cols-[1fr_24rem]">
      <div className="flex flex-col gap-6">
        <Section n={1} icon={UserIcon} title="Contact" description="We'll send your order confirmation and tracking here.">
          <div className="grid gap-4 sm:grid-cols-2">
            <IconField id="name" label="Full name" icon={<UserIcon />}>
              <Input id="name" required autoComplete="name" className="h-11 pl-9" value={form.name} onChange={(e) => set({ name: e.target.value })} />
            </IconField>
            <IconField id="email" label="Email" icon={<MailIcon />}>
              <Input id="email" type="email" required autoComplete="email" className="h-11 pl-9" value={form.email} onChange={(e) => set({ email: e.target.value })} />
            </IconField>
            <div className="sm:col-span-2">
              <IconField id="phone" label="Phone / WhatsApp" icon={<PhoneIcon />}>
                <Input id="phone" type="tel" autoComplete="tel" className="h-11 pl-9" placeholder="+94 77 123 4567" value={form.phone} onChange={(e) => set({ phone: e.target.value })} />
              </IconField>
            </div>
          </div>
        </Section>

        <Section n={2} icon={TruckIcon} title="Delivery" description="Choose how you'd like to receive your gem.">
          <RadioGroup value={delivery} onValueChange={(v) => set({ delivery: v as CheckoutDetails["delivery"] })} className="grid gap-3 sm:grid-cols-2">
            {[
              { value: "courier", icon: TruckIcon, title: "Insured courier", text: "DHL / FedEx, 3–6 working days worldwide" },
              { value: "pickup", icon: StoreIcon, title: "Showroom pickup", text: "Collect in Ratnapura with photo ID" },
            ]
              .filter((o) => (o.value === "courier" ? settings.courier : settings.pickup))
              .map((o) => (
              <Label
                key={o.value}
                className="relative cursor-pointer items-start gap-3 rounded-2xl p-4 font-normal ring-1 ring-foreground/10 transition hover:bg-muted/50 has-data-checked:bg-primary/5 has-data-checked:ring-2 has-data-checked:ring-primary"
              >
                <RadioGroupItem value={o.value} className="absolute top-4 right-4" />
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <o.icon className="size-5" />
                </span>
                <span className="flex flex-col gap-1 pr-6">
                  <span className="font-medium">{o.title}</span>
                  <span className="text-sm text-muted-foreground">{o.text}</span>
                  <span className="mt-1 w-fit rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-700">Free</span>
                </span>
              </Label>
            ))}
          </RadioGroup>

          {delivery === "courier" ? (
            <div className="mt-6 grid gap-4 border-t pt-6 sm:grid-cols-2">
              <p className="text-sm font-medium sm:col-span-2">Delivery address</p>
              <div className="sm:col-span-2">
                <IconField id="address" label="Street address" icon={<HomeIcon />}>
                  <Input id="address" required autoComplete="street-address" className="h-11 pl-9" placeholder="House number and street" value={form.address} onChange={(e) => set({ address: e.target.value })} />
                </IconField>
              </div>
              <IconField id="city" label="City" icon={<Building2Icon />}>
                <Input id="city" required autoComplete="address-level2" className="h-11 pl-9" value={form.city} onChange={(e) => set({ city: e.target.value })} />
              </IconField>
              <IconField id="postcode" label="Postal code" icon={<MailboxIcon />}>
                <Input id="postcode" autoComplete="postal-code" className="h-11 pl-9" value={form.postcode} onChange={(e) => set({ postcode: e.target.value })} />
              </IconField>
              <div className="flex flex-col gap-2 sm:col-span-2">
                <Label>Country</Label>
                <Select value={form.country} onValueChange={(v) => set({ country: v as string })}>
                  <SelectTrigger className="h-11 w-full data-[size=default]:h-11" aria-label="Country">
                    <span className="flex items-center gap-2">
                      <GlobeIcon className="text-muted-foreground" />
                      <SelectValue />
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    {COUNTRIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          ) : (
            <div className="mt-6 flex items-start gap-4 rounded-2xl bg-muted/50 p-5 ring-1 ring-foreground/5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-slate-950 text-amber-300">
                <MapPinIcon className="size-5" />
              </span>
              <div className="text-sm">
                <p className="font-medium">Nuwan Gems showroom</p>
                <p className="text-muted-foreground">Main Street, Ratnapura, Sri Lanka</p>
                <p className="mt-2 flex items-center gap-1.5 text-muted-foreground">
                  <ClockIcon className="size-3.5" /> Mon–Sat, 9:00–17:00. We'll message you when it's ready.
                </p>
              </div>
            </div>
          )}
        </Section>

        <Section n={3} icon={CreditCardIcon} title="Payment" description="International Visa and Mastercard, charged in USD or LKR.">
          <div className="flex flex-col gap-4 rounded-2xl bg-slate-950 p-5 text-sm text-slate-300 sm:flex-row sm:items-center">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-amber-300">
              <LockIcon className="size-5" />
            </span>
            <p className="flex-1">
              You'll enter your card on our payment gateway's PCI-DSS compliant page. Your card details never reach our servers; we only receive a signed confirmation that the payment succeeded.
            </p>
            <span className="flex shrink-0 gap-1.5">
              {["Visa", "Mastercard"].map((c) => (
                <span key={c} className="rounded-md border border-white/15 bg-white/5 px-2 py-1 text-xs font-semibold text-white">
                  {c}
                </span>
              ))}
            </span>
          </div>
        </Section>
      </div>

      <Card className="gap-0 overflow-hidden rounded-3xl py-0 shadow-xl shadow-slate-950/5 lg:sticky lg:top-28">
        <CardHeader className="relative isolate overflow-hidden bg-slate-950 py-5 text-white">
          <div className="absolute -top-16 -right-10 -z-10 size-40 rounded-full bg-blue-600/40 blur-3xl" />
          <CardTitle className="text-lg text-white">Order summary</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 py-5">
          {items.map((g) => (
            <div key={g.slug} className="flex items-center gap-3">
              <GemVisual tone={g.tone} cut={g.cut} label={gemAlt(g)} className="size-14 shrink-0 rounded-xl" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-medium">{g.name}</span>
                <span className="text-xs text-muted-foreground">
                  {g.carat} ct · {g.certificate.lab} certified
                </span>
              </span>
              <span className="font-medium">{price(g.priceUsd)}</span>
            </div>
          ))}
          <Separator className="my-2" />
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Subtotal</span>
            <span>{price(total)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{delivery === "courier" ? "Insured shipping" : "Showroom pickup"}</span>
            <span className="font-medium text-emerald-700">Free</span>
          </div>
          <Separator className="my-2" />
          <div className="flex items-end justify-between">
            <span className="font-medium">Total</span>
            <span className="font-heading text-2xl font-semibold">{price(total)}</span>
          </div>
        </CardContent>
        <CardFooter className="flex-col gap-3 border-t bg-muted/30 py-5">
          <Button type="submit" size="lg" className="h-12 w-full text-base shadow-lg shadow-primary/25">
            Continue to payment <ArrowRightIcon />
          </Button>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheckIcon className="size-3.5 text-primary" /> PCI-DSS payment gateway · HTTPS
          </p>
        </CardFooter>
      </Card>

    </form>
    </div>
  );
}

/** Step 3: card payment on its own page, using the details saved on /checkout. */
export function PaymentPage() {
  const cart = useStore((s) => s.cart);
  const inventory = useStore((s) => s.inventory);
  const user = useStore((s) => s.user);
  const currency = useStore((s) => s.currency);
  const rate = useStore((s) => s.rate);
  const details = useStore((s) => s.checkout);
  const price = usePrice();
  const items = inventory.filter((g) => cart.includes(g.slug));
  const total = items.reduce((s, g) => s + g.priceUsd, 0);

  if (!items.length) return <NothingToCheckOut />;
  if (!user) return <SignInRequired />;
  if (!details) {
    return (
      <EmptyState
        icon={ClipboardListIcon}
        title="Add your details first"
        description="We need your contact and delivery details before you pay. It only takes a minute."
        tone="from-amber-100 via-amber-300 to-amber-600"
      >
        <a href="/checkout" className={cn(buttonVariants({ size: "lg", className: "h-11 px-6" }))}>
          Enter delivery details <ArrowRightIcon />
        </a>
      </EmptyState>
    );
  }

  // Demo of the gateway's signed callback: in production the Spring Boot server verifies
  // Stripe's signed webhook before marking the order paid.
  const completePayment = () => {
    const id = `NG-${Math.floor(1043 + Math.random() * 900)}`;
    const order: Order = {
      id,
      date: new Date().toISOString().slice(0, 10),
      customer: details.name,
      email: details.email,
      country: details.delivery === "pickup" ? "Sri Lanka" : details.country,
      items: items.map((g) => ({ slug: g.slug, name: `${g.name} ${g.carat} ct`, priceUsd: g.priceUsd })),
      totalUsd: total,
      currency,
      status: "paid",
      tracking: "",
      delivery: details.delivery,
      address: details.delivery === "courier" ? [details.address, details.city, details.postcode].filter(Boolean).join(", ") : undefined,
      phone: details.phone || undefined,
    };
    setState((s) => ({
      orders: [order, ...s.orders],
      cart: [],
      checkout: null,
      inventory: s.inventory.map((g) => (cart.includes(g.slug) ? { ...g, status: "sold" } : g)),
    }));
    window.location.href = `/order-success?id=${id}`;
  };

  return (
    <div className="flex flex-col gap-8">
      <CheckoutSteps current={2} />
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_24rem]">
        <Section n={3} icon={CreditCardIcon} title="Card details" description="Entered in Stripe's secure form. Your card never touches our servers.">
          <div className="mb-6 flex items-center justify-between rounded-2xl bg-slate-950 px-5 py-4 text-white">
            <span className="flex items-center gap-2 text-sm text-slate-300">
              <LockIcon className="size-4 text-amber-300" /> Amount due
            </span>
            <span className="font-heading text-2xl font-semibold">{price(total)}</span>
          </div>
          <StripeCardForm
            amount={currency === "LKR" ? total * rate : total}
            currency={currency}
            payLabel={`Pay ${price(total)}`}
            cancelLabel="Back to details"
            onCancel={() => (window.location.href = "/checkout")}
            onSuccess={completePayment}
          />
        </Section>

        <Card className="gap-0 overflow-hidden rounded-3xl py-0 shadow-xl shadow-slate-950/5 lg:sticky lg:top-28">
          <CardHeader className="relative isolate overflow-hidden bg-slate-950 py-5 text-white">
            <div className="absolute -top-16 -right-10 -z-10 size-40 rounded-full bg-blue-600/40 blur-3xl" />
            <CardTitle className="text-lg text-white">Order summary</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 py-5">
            {items.map((g) => (
              <div key={g.slug} className="flex items-center gap-3">
                <GemVisual tone={g.tone} cut={g.cut} label={gemAlt(g)} className="size-14 shrink-0 rounded-xl" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-medium">{g.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {g.carat} ct · {g.certificate.lab} certified
                  </span>
                </span>
                <span className="font-medium">{price(g.priceUsd)}</span>
              </div>
            ))}
            <Separator className="my-2" />
            <div className="flex items-start gap-3 rounded-2xl bg-muted/50 p-4 text-sm">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                {details.delivery === "courier" ? <TruckIcon className="size-4" /> : <StoreIcon className="size-4" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-medium">{details.delivery === "courier" ? "Insured courier to" : "Showroom pickup"}</p>
                <p className="text-muted-foreground">{details.name}</p>
                {details.delivery === "courier" ? (
                  <p className="text-muted-foreground">
                    {details.address}, {details.city} {details.postcode}, {details.country}
                  </p>
                ) : (
                  <p className="text-muted-foreground">Main Street, Ratnapura, Sri Lanka</p>
                )}
                <p className="mt-1 truncate text-muted-foreground">{details.email}</p>
              </div>
              <a href="/checkout" className="flex cursor-pointer items-center gap-1 text-xs font-medium text-primary hover:underline">
                <PencilIcon className="size-3" /> Edit
              </a>
            </div>
            <Separator className="my-2" />
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{price(total)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{details.delivery === "courier" ? "Insured shipping" : "Showroom pickup"}</span>
              <span className="font-medium text-emerald-700">Free</span>
            </div>
            <div className="flex items-end justify-between pt-2">
              <span className="font-medium">Total</span>
              <span className="font-heading text-2xl font-semibold">{price(total)}</span>
            </div>
          </CardContent>
          <CardFooter className="justify-center gap-1.5 border-t bg-muted/30 py-4 text-xs text-muted-foreground">
            <ShieldCheckIcon className="size-3.5 text-primary" /> Payments secured by Stripe · PCI-DSS
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}

export function OrderSuccess() {
  const orders = useStore((s) => s.orders);
  const price = usePrice();
  const [id, setId] = useState<string | null>(null);
  useEffect(() => setId(new URLSearchParams(window.location.search).get("id")), []);
  const order = orders.find((o) => o.id === id);

  return (
    <div className="flex flex-col items-center gap-8">
    <CheckoutSteps current={3} />
    <Card className="w-full max-w-lg text-center">
      <CardHeader>
        <ShieldCheckIcon className="mx-auto mb-2 size-10 text-primary" />
        <CardTitle className="text-2xl">Thank you. Your payment was received.</CardTitle>
        <CardDescription>
          {order ? `Order ${order.id} · ${price(order.totalUsd)}. ` : ""}A confirmation email has been sent to {order?.email ?? "you"} and to our team.
        </CardDescription>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        We'll pack your gem with its original certificate and email you a tracking number once it ships.
      </CardContent>
      <CardFooter className="justify-center gap-2 border-t pt-4 pb-4">
        <a href="/account" className={cn(buttonVariants({ variant: "outline" }))}>View order history</a>
        <a href="/shop" className={cn(buttonVariants())}>Continue shopping</a>
      </CardFooter>
    </Card>
    </div>
  );
}
