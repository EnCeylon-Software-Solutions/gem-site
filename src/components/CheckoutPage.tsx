import { useEffect, useState, type FormEvent } from "react";
import { LockIcon, ShieldCheckIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { GemVisual } from "@/components/GemVisual";
import { gemAlt, type Order } from "@/lib/gems";
import { setState, usePrice, useStore } from "@/lib/store";

const COUNTRIES = ["Sri Lanka", "United States", "United Kingdom", "Germany", "Switzerland", "Japan", "Australia", "United Arab Emirates", "Singapore", "Other"];

export function CheckoutPage() {
  const cart = useStore((s) => s.cart);
  const inventory = useStore((s) => s.inventory);
  const user = useStore((s) => s.user);
  const currency = useStore((s) => s.currency);
  const price = usePrice();
  const items = inventory.filter((g) => cart.includes(g.slug));
  const total = items.reduce((s, g) => s + g.priceUsd, 0);

  const [country, setCountry] = useState("Sri Lanka");
  const [delivery, setDelivery] = useState("courier");
  const [form, setForm] = useState({ name: "", email: "" });
  const [gateway, setGateway] = useState(false);

  useEffect(() => {
    if (user) setForm({ name: user.name, email: user.email });
  }, [user]);

  if (!items.length) {
    return (
      <div className="rounded-xl border border-dashed p-16 text-center">
        <p className="font-heading text-lg font-medium">Nothing to check out</p>
        <a href="/shop" className={cn(buttonVariants({ className: "mt-4" }))}>Browse gems</a>
      </div>
    );
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setGateway(true);
  };

  // Demo of the gateway's signed callback: in production the Spring Boot server verifies the
  // PayHere notification signature before marking the order paid.
  const completePayment = () => {
    const id = `NG-${Math.floor(1043 + Math.random() * 900)}`;
    const order: Order = {
      id,
      date: new Date().toISOString().slice(0, 10),
      customer: form.name,
      email: form.email,
      country,
      items: items.map((g) => ({ slug: g.slug, name: `${g.name} ${g.carat} ct`, priceUsd: g.priceUsd })),
      totalUsd: total,
      currency,
      status: "paid",
      tracking: "",
    };
    setState((s) => ({
      orders: [order, ...s.orders],
      cart: [],
      inventory: s.inventory.map((g) => (cart.includes(g.slug) ? { ...g, status: "sold" } : g)),
    }));
    window.location.href = `/order-success?id=${id}`;
  };

  return (
    <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_24rem]">
      <div className="flex flex-col gap-6">
        {!user && (
          <Alert>
            <AlertTitle>Checking out as a guest</AlertTitle>
            <AlertDescription>
              <span>
                Have an account? <a href="/account" className="underline">Sign in</a> to track this order in your order history.
              </span>
            </AlertDescription>
          </Alert>
        )}
        <Card>
          <CardHeader>
            <CardTitle>Contact</CardTitle>
            <CardDescription>We'll send your order confirmation here.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="name">Full name</Label>
              <Input id="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="flex flex-col gap-2 sm:col-span-2">
              <Label htmlFor="phone">Phone / WhatsApp</Label>
              <Input id="phone" type="tel" placeholder="+94 77 123 4567" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Delivery</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <RadioGroup value={delivery} onValueChange={(v) => setDelivery(v as string)} className="grid gap-3 sm:grid-cols-2">
              <Label className="items-start rounded-xl border p-4 font-normal has-data-checked:border-primary">
                <RadioGroupItem value="courier" />
                <span className="flex flex-col gap-1">
                  <span className="font-medium">Insured courier</span>
                  <span className="text-muted-foreground">DHL / FedEx, 3–6 days worldwide. Free.</span>
                </span>
              </Label>
              <Label className="items-start rounded-xl border p-4 font-normal has-data-checked:border-primary">
                <RadioGroupItem value="pickup" />
                <span className="flex flex-col gap-1">
                  <span className="font-medium">Showroom pickup</span>
                  <span className="text-muted-foreground">Collect in Ratnapura with photo ID.</span>
                </span>
              </Label>
            </RadioGroup>
            {delivery === "courier" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2 sm:col-span-2">
                  <Label htmlFor="address">Address</Label>
                  <Textarea id="address" required rows={2} />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="city">City</Label>
                  <Input id="city" required />
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Country</Label>
                  <Select value={country} onValueChange={(v) => setCountry(v as string)}>
                    <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {COUNTRIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payment</CardTitle>
            <CardDescription>Visa or Mastercard</CardDescription>
          </CardHeader>
          <CardContent className="flex items-start gap-3 text-sm text-muted-foreground">
            <LockIcon className="mt-0.5 size-4 shrink-0 text-primary" />
            You'll enter your card on PayHere's PCI-DSS compliant payment page. Your card details never reach our servers. We only receive a signed confirmation that the payment succeeded.
          </CardContent>
        </Card>
      </div>

      <Card className="h-fit lg:sticky lg:top-24">
        <CardHeader>
          <CardTitle>Order summary</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {items.map((g) => (
            <div key={g.slug} className="flex items-center gap-3">
              <GemVisual tone={g.tone} cut={g.cut} label={gemAlt(g)} className="size-14 shrink-0 rounded-lg" />
              <span className="flex-1">{g.name} · {g.carat} ct</span>
              <span className="font-medium">{price(g.priceUsd)}</span>
            </div>
          ))}
          <Separator className="my-2" />
          <div className="flex justify-between font-heading text-lg font-semibold"><span>Total</span><span>{price(total)}</span></div>
        </CardContent>
        <CardFooter className="flex-col gap-2 border-t pt-4 pb-4">
          <Button type="submit" size="lg" className="h-11 w-full">
            <LockIcon /> Pay {price(total)}
          </Button>
          <p className="flex items-center gap-1 text-xs text-muted-foreground"><ShieldCheckIcon className="size-3.5" /> Secured by PayHere · HTTPS</p>
        </CardFooter>
      </Card>

      <Dialog open={gateway} onOpenChange={setGateway}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>PayHere secure payment (demo)</DialogTitle>
            <DialogDescription>
              On the live site the customer is redirected to the payment gateway here to enter their card. This demo skips that step. No card is charged.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-between rounded-lg bg-muted p-4 font-medium">
            <span>Amount</span>
            <span>{price(total)}</span>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setGateway(false)}>Cancel</Button>
            <Button onClick={completePayment}>Simulate successful payment</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </form>
  );
}

export function OrderSuccess() {
  const orders = useStore((s) => s.orders);
  const price = usePrice();
  const [id, setId] = useState<string | null>(null);
  useEffect(() => setId(new URLSearchParams(window.location.search).get("id")), []);
  const order = orders.find((o) => o.id === id);

  return (
    <Card className="mx-auto max-w-lg text-center">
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
  );
}
