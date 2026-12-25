import { useEffect, useState, type ComponentType, type MouseEvent, type ReactNode } from "react";
import { toast } from "sonner";
import {
  BadgeDollarSignIcon,
  CircleAlertIcon,
  CreditCardIcon,
  ExternalLinkIcon,
  KeyRoundIcon,
  LockIcon,
  MailIcon,
  MapPinIcon,
  RotateCcwIcon,
  ShieldCheckIcon,
  StoreIcon,
  TriangleAlertIcon,
  TruckIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { AdminShell } from "@/components/admin/AdminShell";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { cn } from "@/lib/utils";
import { CURRENCY_INFO, formatPrice, resetDemo, setState, useStore, type Rates, type StoreSettings } from "@/lib/store";

const stripeKey = import.meta.env.PUBLIC_STRIPE_PUBLISHABLE_KEY as string | undefined;

const SECTIONS: { id: string; label: string; icon: ComponentType<{ className?: string }> }[] = [
  { id: "profile", label: "Store profile", icon: StoreIcon },
  { id: "currency", label: "Currency", icon: BadgeDollarSignIcon },
  { id: "delivery", label: "Delivery", icon: TruckIcon },
  { id: "payments", label: "Payments", icon: CreditCardIcon },
  { id: "security", label: "Security", icon: ShieldCheckIcon },
  { id: "danger", label: "Danger zone", icon: TriangleAlertIcon },
];

const RATE_CODES = ["SGD", "GBP", "CAD"] as const;
const toFields = (r: Rates) => ({ SGD: String(r.SGD), GBP: String(r.GBP), CAD: String(r.CAD) });

/** A settings card: title and description on top, one row per setting below. */
function SettingsCard({
  id,
  title,
  description,
  children,
  footer,
  className,
}: {
  id: string;
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <Card id={id} className={cn("scroll-mt-24 gap-0 py-0", className)}>
      <CardHeader className="border-b py-5">
        <CardTitle className="text-base">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="divide-y px-6">{children}</CardContent>
      {footer && <CardFooter className="px-6 py-3 text-sm text-muted-foreground">{footer}</CardFooter>}
    </Card>
  );
}

/** One setting: label and help text on the left, the control on the right. */
function Row({ label, hint, htmlFor, children, align = "start" }: { label: string; hint?: ReactNode; htmlFor?: string; children: ReactNode; align?: "start" | "end" }) {
  return (
    <div className="grid gap-3 py-5 sm:grid-cols-[minmax(0,16rem)_1fr] sm:gap-8">
      <div>
        <Label htmlFor={htmlFor} className="text-sm font-medium">
          {label}
        </Label>
        {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
      </div>
      <div className={cn("flex min-w-0 items-center", align === "end" ? "sm:justify-end" : "")}>{children}</div>
    </div>
  );
}

/** Tracks which section is in view, for the side navigation. */
function useActiveSection() {
  const [active, setActive] = useState(SECTIONS[0].id);
  useEffect(() => {
    const onScroll = () => {
      let current = SECTIONS[0].id;
      for (const s of SECTIONS) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= 140) current = s.id;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = SECTIONS[SECTIONS.length - 1].id;
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return [active, setActive] as const;
}

export function AdminSettings() {
  const saved = useStore((s) => s.settings);
  const savedRates = useStore((s) => s.rates);
  const [form, setForm] = useState<StoreSettings>(saved);
  const [rates, setRates] = useState<Record<keyof Rates, string>>(toFields(savedRates));
  const [active, setActive] = useActiveSection();
  const set = (p: Partial<StoreSettings>) => setForm((f) => ({ ...f, ...p }));

  useEffect(() => setForm(saved), [saved]);
  useEffect(() => setRates(toFields(savedRates)), [savedRates]);

  const parsed = { SGD: Number(rates.SGD), GBP: Number(rates.GBP), CAD: Number(rates.CAD) };
  const ratesValid = RATE_CODES.every((c) => parsed[c] > 0);
  const deliveryValid = form.courier || form.pickup;
  const dirty = JSON.stringify(form) !== JSON.stringify(saved) || RATE_CODES.some((c) => parsed[c] !== savedRates[c]);
  const valid = ratesValid && deliveryValid;

  // Warn before leaving the page with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const save = () => {
    setState({ settings: form, rates: parsed });
    toast.success("Settings saved");
  };
  const discard = () => {
    setForm(saved);
    setRates(toFields(savedRates));
  };
  const jump = (id: string) => (e: MouseEvent) => {
    e.preventDefault();
    setActive(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <AdminShell active="settings" title="Settings" description="Manage your store details, currencies, delivery, payments and security.">
      <div className={cn("grid items-start gap-6 lg:grid-cols-[13rem_1fr] lg:gap-10", dirty && "pb-20")}>
        {/* Section navigation */}
        <nav aria-label="Settings sections" className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 lg:sticky lg:top-24 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
          {SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              onClick={jump(s.id)}
              aria-current={active === s.id ? "true" : undefined}
              className={cn(
                "flex shrink-0 cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm whitespace-nowrap text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                "aria-[current=true]:bg-primary/10 aria-[current=true]:font-medium aria-[current=true]:text-primary",
                s.id === "danger" && "text-destructive/80 hover:text-destructive aria-[current=true]:bg-destructive/10 aria-[current=true]:text-destructive",
              )}
            >
              <s.icon className="size-4" />
              {s.label}
            </a>
          ))}
        </nav>

        <div className="flex min-w-0 flex-col gap-6">
          <SettingsCard id="profile" title="Store profile" description="Shown to customers on the contact page, at checkout and in emails.">
            <Row label="Store name" htmlFor="s-name">
              <Input id="s-name" className="h-10 max-w-md" value={form.storeName} onChange={(e) => set({ storeName: e.target.value })} />
            </Row>
            <Row label="Contact email" hint="Where customer enquiries and order emails are sent." htmlFor="s-email">
              <InputGroup className="h-10 max-w-md">
                <InputGroupAddon>
                  <MailIcon />
                </InputGroupAddon>
                <InputGroupInput id="s-email" type="email" value={form.email} onChange={(e) => set({ email: e.target.value })} />
              </InputGroup>
            </Row>
            <Row label="WhatsApp number" hint="Include the country code, e.g. +261." htmlFor="s-wa">
              <InputGroup className="h-10 max-w-md">
                <InputGroupAddon>
                  <WhatsAppIcon />
                </InputGroupAddon>
                <InputGroupInput id="s-wa" type="tel" value={form.whatsapp} onChange={(e) => set({ whatsapp: e.target.value })} />
              </InputGroup>
            </Row>
            <Row label="Showroom address" hint="Used for pickup orders and the contact page map." htmlFor="s-showroom">
              <div className="relative w-full max-w-md">
                <MapPinIcon className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" />
                <Textarea id="s-showroom" rows={2} className="pl-9" value={form.showroom} onChange={(e) => set({ showroom: e.target.value })} />
              </div>
            </Row>
          </SettingsCard>

          <SettingsCard
            id="currency"
            title="Currency"
            description="Prices are stored in US dollars. Set the rates used to show prices in other currencies."
            footer={
              <span className="flex items-center gap-2">
                <CircleAlertIcon className="size-4 shrink-0" /> Rates are not updated automatically. Review them regularly.
              </span>
            }
          >
            <Row label="Base currency" hint="Used for all product prices.">
              <Badge variant="secondary" className="h-7 px-3 text-sm">
                USD · US dollar
              </Badge>
            </Row>
            {RATE_CODES.map((c) => (
              <Row
                key={c}
                label={`${CURRENCY_INFO[c].name} (${c})`}
                hint={parsed[c] > 0 ? `US$1,000 shows as ${formatPrice(1000, c, parsed)}` : "Enter a rate above zero."}
                htmlFor={`s-rate-${c}`}
              >
                <InputGroup className="h-10 max-w-xs">
                  <InputGroupAddon>
                    <InputGroupText>US$1 =</InputGroupText>
                  </InputGroupAddon>
                  <InputGroupInput
                    id={`s-rate-${c}`}
                    type="number"
                    min="0"
                    step="0.0001"
                    inputMode="decimal"
                    className="tabular-nums"
                    value={rates[c]}
                    onChange={(e) => setRates((r) => ({ ...r, [c]: e.target.value }))}
                    aria-invalid={!(parsed[c] > 0)}
                  />
                  <InputGroupAddon align="inline-end">
                    <InputGroupText className="font-medium text-foreground">{c}</InputGroupText>
                  </InputGroupAddon>
                </InputGroup>
              </Row>
            ))}
          </SettingsCard>

          <SettingsCard
            id="delivery"
            title="Delivery"
            description="Choose which delivery options customers can pick at checkout."
            footer={
              !deliveryValid ? (
                <span className="flex items-center gap-2 text-destructive">
                  <TriangleAlertIcon className="size-4 shrink-0" /> Keep at least one delivery option turned on.
                </span>
              ) : undefined
            }
          >
            <Row label="Insured courier" hint="DHL or FedEx, tracked and insured worldwide. Free for the customer." htmlFor="s-courier" align="end">
              <Switch id="s-courier" checked={form.courier} onCheckedChange={(v) => set({ courier: Boolean(v) })} />
            </Row>
            <Row label="Showroom pickup" hint="Customers collect from the showroom with photo ID." htmlFor="s-pickup" align="end">
              <Switch id="s-pickup" checked={form.pickup} onCheckedChange={(v) => set({ pickup: Boolean(v) })} />
            </Row>
          </SettingsCard>

          <SettingsCard id="payments" title="Payments" description="Card payments are processed by Stripe.">
            <Row label="Payment provider" hint={stripeKey ? "Using the publishable key from your .env file." : "Using Stripe's public demo key. Add PUBLIC_STRIPE_PUBLISHABLE_KEY to .env to connect your account."}>
              <div className="flex w-full flex-wrap items-center justify-between gap-3 rounded-lg p-3 ring-1 ring-foreground/10">
                <span className="flex items-center gap-3">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-primary font-heading font-semibold text-primary-foreground">S</span>
                  <span className="flex flex-col">
                    <span className="font-medium">Stripe</span>
                    <span className="text-xs text-muted-foreground">Cards · 3D Secure</span>
                  </span>
                  <Badge className="bg-amber-100 text-amber-900">Test mode</Badge>
                </span>
                <a href="https://dashboard.stripe.com" target="_blank" rel="noreferrer" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
                  Dashboard <ExternalLinkIcon />
                </a>
              </div>
            </Row>
            <Row label="Accepted cards">
              <div className="flex flex-wrap gap-2">
                {["Visa", "Mastercard"].map((c) => (
                  <Badge key={c} variant="outline" className="h-7 px-3">
                    {c}
                  </Badge>
                ))}
              </div>
            </Row>
            <Row label="Card data" hint="Entered in Stripe's PCI-DSS compliant form.">
              <p className="flex items-center gap-2 text-sm">
                <LockIcon className="size-4 text-emerald-600" /> Card details never reach your server.
              </p>
            </Row>
          </SettingsCard>

          <SettingsCard id="security" title="Security" description="Protect the admin area from unattended sessions.">
            <Row label="Auto sign-out" hint="Signs the admin out after a period of inactivity." htmlFor="s-idle">
              <Select value={String(form.idleMinutes)} onValueChange={(v) => set({ idleMinutes: Number(v) })}>
                <SelectTrigger id="s-idle" className="h-10 w-full max-w-xs data-[size=default]:h-10">
                  <SelectValue>{(v: string) => `After ${v} minutes idle`}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {[5, 15, 30, 60].map((m) => (
                    <SelectItem key={m} value={String(m)}>
                      After {m} minutes idle
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Row>
            <Row label="Admin password" hint="Use at least 12 characters." align="end">
              <Button variant="outline" onClick={() => toast("Password change is handled by the live server (demo).")}>
                <KeyRoundIcon /> Change password
              </Button>
            </Row>
          </SettingsCard>

          <SettingsCard id="danger" title="Danger zone" description="Actions here can't be undone." className="ring-destructive/30">
            <Row label="Reset demo data" hint="Restores the sample gems, orders and settings, empties the cart and signs out the demo customer." align="end">
              <Dialog>
                <DialogTrigger render={<Button variant="destructive" />}>
                  <RotateCcwIcon /> Reset demo
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Reset all demo data?</DialogTitle>
                    <DialogDescription>
                      Products, orders, settings and the cart go back to the sample data. Any changes you've made will be lost.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
                    <DialogClose
                      render={<Button variant="destructive" />}
                      onClick={() => {
                        resetDemo();
                        toast("Demo data reset");
                      }}
                    >
                      <RotateCcwIcon /> Reset demo
                    </DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </Row>
          </SettingsCard>
        </div>
      </div>

      {/* Unsaved changes bar */}
      {dirty && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 shadow-[0_-8px_24px_-12px] shadow-foreground/15 backdrop-blur lg:left-64">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
            <p className="flex items-center gap-2 text-sm font-medium">
              <span className="size-2 rounded-full bg-amber-500" /> You have unsaved changes
              {!valid && <span className="font-normal text-destructive">· fix the highlighted fields to save</span>}
            </p>
            <div className="flex gap-2">
              <Button variant="outline" onClick={discard}>
                Discard
              </Button>
              <Button disabled={!valid} onClick={save}>
                Save changes
              </Button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
