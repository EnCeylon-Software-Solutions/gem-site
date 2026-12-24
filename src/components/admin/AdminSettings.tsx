import { useEffect, useState, type ComponentType, type ReactNode } from "react";
import { toast } from "sonner";
import {
  BadgeDollarSignIcon,
  CreditCardIcon,
  ExternalLinkIcon,
  MailIcon,
  MapPinIcon,
  RotateCcwIcon,
  SaveIcon,
  ShieldCheckIcon,
  StoreIcon,
  TriangleAlertIcon,
  TruckIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { AdminShell } from "@/components/admin/AdminShell";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { cn } from "@/lib/utils";
import { formatPrice, resetDemo, setState, useStore, type StoreSettings } from "@/lib/store";

const stripeKey = import.meta.env.PUBLIC_STRIPE_PUBLISHABLE_KEY as string | undefined;

function Section({ icon: Icon, title, description, children, tone = "bg-primary/10 text-primary" }: { icon: ComponentType<{ className?: string }>; title: string; description: string; children: ReactNode; tone?: string }) {
  return (
    <section className="grid gap-6 rounded-3xl bg-card p-5 ring-1 ring-foreground/10 sm:p-7 lg:grid-cols-[16rem_1fr]">
      <div className="flex gap-3 lg:flex-col">
        <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-2xl", tone)}>
          <Icon className="size-5" />
        </span>
        <div>
          <h2 className="font-heading text-lg font-semibold">{title}</h2>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  );
}

function Toggle({ id, title, text, checked, onChange }: { id: string; title: string; text: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl p-4 ring-1 ring-foreground/10 transition-colors hover:bg-muted/40">
      <span>
        <span className="block font-medium">{title}</span>
        <span className="block text-sm text-muted-foreground">{text}</span>
      </span>
      <Switch id={id} checked={checked} onCheckedChange={(v) => onChange(Boolean(v))} />
    </label>
  );
}

export function AdminSettings() {
  const saved = useStore((s) => s.settings);
  const savedRate = useStore((s) => s.rate);
  const [form, setForm] = useState<StoreSettings>(saved);
  const [rate, setRate] = useState(String(savedRate));
  const set = (p: Partial<StoreSettings>) => setForm((f) => ({ ...f, ...p }));

  useEffect(() => setForm(saved), [saved]);
  useEffect(() => setRate(String(savedRate)), [savedRate]);

  const dirty = JSON.stringify(form) !== JSON.stringify(saved) || Number(rate) !== savedRate;
  const valid = Number(rate) > 0 && (form.courier || form.pickup);

  const save = () => {
    setState({ settings: form, rate: Number(rate) });
    toast.success("Settings saved");
  };

  return (
    <AdminShell
      active="settings"
      title="Settings"
      description="Store details, currency, delivery, payments and security."
      actions={
        <Button size="lg" className="h-10 px-5 shadow-lg shadow-primary/25" disabled={!dirty || !valid} onClick={save}>
          <SaveIcon /> Save changes
        </Button>
      }
    >
      <Section icon={StoreIcon} title="Store profile" description="Shown to customers on the contact page and in emails.">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="s-name">Store name</Label>
            <Input id="s-name" className="h-10" value={form.storeName} onChange={(e) => set({ storeName: e.target.value })} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="s-email">Contact email</Label>
            <div className="relative">
              <MailIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="s-email" type="email" className="h-10 pl-9" value={form.email} onChange={(e) => set({ email: e.target.value })} />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="s-wa">WhatsApp number</Label>
            <div className="relative">
              <WhatsAppIcon className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2" />
              <Input id="s-wa" type="tel" className="h-10 pl-9" value={form.whatsapp} onChange={(e) => set({ whatsapp: e.target.value })} />
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:col-span-2">
            <Label htmlFor="s-showroom">Showroom address</Label>
            <div className="relative">
              <MapPinIcon className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" />
              <Textarea id="s-showroom" rows={2} className="pl-9" value={form.showroom} onChange={(e) => set({ showroom: e.target.value })} />
            </div>
          </div>
        </div>
      </Section>

      <Section icon={BadgeDollarSignIcon} title="Currency" description="Gem prices are stored in USD. Customers can switch to LKR." tone="bg-amber-500/15 text-amber-700">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="s-rate">Exchange rate (LKR per 1 USD)</Label>
            <Input id="s-rate" type="number" min="1" step="0.01" className="h-10" value={rate} onChange={(e) => setRate(e.target.value)} aria-invalid={!(Number(rate) > 0)} />
          </div>
          <div className="flex flex-col justify-center gap-1 rounded-2xl bg-muted/50 p-4 text-sm">
            <span className="text-muted-foreground">Preview</span>
            <span className="font-heading text-lg font-semibold">
              $1,000 = {formatPrice(1000, "LKR", Number(rate) || 0)}
            </span>
          </div>
        </div>
      </Section>

      <Section icon={TruckIcon} title="Delivery" description="Which delivery options customers can choose at checkout." tone="bg-violet-500/10 text-violet-600">
        <Toggle id="s-courier" title="Insured courier" text="DHL / FedEx worldwide, free for the customer" checked={form.courier} onChange={(courier) => set({ courier })} />
        <Toggle id="s-pickup" title="Showroom pickup" text="Customers collect from the Ratnapura showroom" checked={form.pickup} onChange={(pickup) => set({ pickup })} />
        {!form.courier && !form.pickup && (
          <p className="flex items-center gap-2 text-sm text-destructive">
            <TriangleAlertIcon className="size-4" /> Keep at least one delivery option on.
          </p>
        )}
      </Section>

      <Section icon={CreditCardIcon} title="Payments" description="Card payments are handled by Stripe. Card details never reach your server." tone="bg-emerald-500/10 text-emerald-600">
        <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-slate-950 p-5 text-white">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-white/10 font-heading text-lg font-semibold">S</span>
          <div className="flex-1">
            <p className="flex items-center gap-2 font-medium">
              Stripe
              <Badge className="bg-amber-300 text-slate-950">Test mode</Badge>
            </p>
            <p className="text-sm text-slate-400">
              {stripeKey ? "Using the publishable key from your .env file." : "Using Stripe's public demo key. Add PUBLIC_STRIPE_PUBLISHABLE_KEY to .env to use your account."}
            </p>
          </div>
          <a href="https://dashboard.stripe.com" target="_blank" rel="noreferrer" className={cn(buttonVariants({ variant: "outline", className: "border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white" }))}>
            Stripe dashboard <ExternalLinkIcon />
          </a>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          <span className="text-muted-foreground">Accepted:</span>
          {["Visa", "Mastercard"].map((c) => (
            <Badge key={c} variant="outline">
              {c}
            </Badge>
          ))}
        </div>
      </Section>

      <Section icon={ShieldCheckIcon} title="Security" description="Protects the admin area from unattended sessions." tone="bg-blue-500/10 text-blue-600">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label>Auto sign-out after</Label>
            <Select value={String(form.idleMinutes)} onValueChange={(v) => set({ idleMinutes: Number(v) })}>
              <SelectTrigger className="h-10 w-full data-[size=default]:h-10" aria-label="Auto sign-out">
                <SelectValue>{(v: string) => `${v} minutes idle`}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {[5, 15, 30, 60].map((m) => (
                  <SelectItem key={m} value={String(m)}>
                    {m} minutes idle
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <Label>Admin password</Label>
            <Button variant="outline" className="h-10 justify-start" onClick={() => toast("Password change is handled by the live server (demo).")}>
              Change password
            </Button>
          </div>
        </div>
      </Section>

      <Section icon={RotateCcwIcon} title="Demo data" description="Restore the sample gems, orders and settings." tone="bg-destructive/10 text-destructive">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4 ring-1 ring-destructive/20">
          <p className="text-sm text-muted-foreground">Also empties the cart and signs out the demo customer. This can't be undone.</p>
          <Button
            variant="destructive"
            onClick={() => {
              resetDemo();
              toast("Demo data reset");
            }}
          >
            <RotateCcwIcon /> Reset demo
          </Button>
        </div>
      </Section>
    </AdminShell>
  );
}
