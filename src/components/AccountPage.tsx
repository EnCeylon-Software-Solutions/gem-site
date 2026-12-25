import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import {
  ArrowRightIcon,
  BadgeCheckIcon,
  LockIcon,
  LogInIcon,
  LogOutIcon,
  MailIcon,
  PackageIcon,
  ReceiptIcon,
  ShieldCheckIcon,
  TruckIcon,
  UserIcon,
  UserPlusIcon,
  WalletIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GemVisual } from "@/components/GemVisual";
import { EmptyState } from "@/components/EmptyState";
import { TablePagination, usePaged } from "@/components/TablePagination";
import { gemAlt, gems, type OrderStatus } from "@/lib/gems";
import { setState, usePrice, useStore } from "@/lib/store";

const showcase = gems.find((g) => g.colour === "Padparadscha") ?? gems[0];

const statusStyle: Record<OrderStatus, string> = {
  pending: "bg-slate-500/10 text-slate-600",
  paid: "bg-blue-500/10 text-blue-600",
  packed: "bg-amber-500/15 text-amber-700",
  shipped: "bg-violet-500/10 text-violet-600",
  delivered: "bg-emerald-500/10 text-emerald-700",
};

/** Label + input with a leading icon. */
function IconField({ id, label, icon, children }: { id: string; label: string; icon: ReactNode; children: ReactNode }) {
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

/** Google "G" mark, coloured per Google's sign-in button guidelines. */
function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5">
      <path className="fill-[#4285F4]" d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.81z" />
      <path className="fill-[#34A853]" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.88-3.01c-1.07.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.72-4.95H1.27v3.11A12 12 0 0 0 12 24z" />
      <path className="fill-[#FBBC05]" d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28V6.61H1.27a12 12 0 0 0 0 10.78l4.01-3.11z" />
      <path className="fill-[#EA4335]" d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.61l4.01 3.11C6.22 6.88 8.87 4.77 12 4.77z" />
    </svg>
  );
}

/**
 * Demo of Google sign-in. On the live site this button starts Google's OAuth flow
 * (Google Identity Services), and the Spring Boot server verifies the returned ID token
 * before issuing its own JWT session.
 */
function GoogleButton({ label }: { label: string }) {
  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      className="h-11 gap-3 text-base shadow-xs"
      onClick={() => {
        setState({ user: { name: "Google Demo User", email: "google.demo@example.com" } });
        toast.success("Signed in with Google (demo)", {
          description: "On the live site this opens Google's secure sign-in window.",
        });
      }}
    >
      <GoogleIcon /> {label}
    </Button>
  );
}

function AuthForm({ mode }: { mode: "signin" | "register" }) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    // Demo only. The live site authenticates against Spring Security (JWT, BCrypt-hashed passwords).
    setState({ user: { name: name || email.split("@")[0], email } });
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-5 pt-4">
      <div>
        <h2 className="font-heading text-2xl font-semibold tracking-tight">{mode === "signin" ? "Welcome back" : "Create your account"}</h2>
        <p className="text-sm text-muted-foreground">
          {mode === "signin" ? "Sign in to see your orders and track deliveries." : "Save your details and track every order in one place."}
        </p>
      </div>
      <GoogleButton label={mode === "signin" ? "Continue with Google" : "Sign up with Google"} />
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <Separator className="flex-1" /> or with email <Separator className="flex-1" />
      </div>
      {mode === "register" && (
        <IconField id={`${mode}-name`} label="Full name" icon={<UserIcon />}>
          <Input id={`${mode}-name`} required className="h-11 pl-9" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
        </IconField>
      )}
      <IconField id={`${mode}-email`} label="Email" icon={<MailIcon />}>
        <Input id={`${mode}-email`} type="email" required className="h-11 pl-9" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      </IconField>
      <IconField id={`${mode}-password`} label="Password" icon={<LockIcon />}>
        <Input id={`${mode}-password`} type="password" required minLength={8} className="h-11 pl-9" placeholder="At least 8 characters" />
      </IconField>
      <Button type="submit" size="lg" className="h-11 text-base">
        {mode === "signin" ? "Sign in" : "Create account"} <ArrowRightIcon />
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        Just browsing?{" "}
        <a href="/shop" className="font-medium text-foreground underline-offset-4 hover:underline">
          Continue as a guest
        </a>
      </p>
      <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
        <ShieldCheckIcon className="size-3.5" /> Demo: any email and an 8+ character password will work.
      </p>
    </form>
  );
}

/** Where to send the customer after signing in. Only same-site paths are allowed (no open redirects). */
function safeNext() {
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : null;
}

function AuthScreen() {
  const [tab, setTab] = useState("signin");
  const [next, setNext] = useState<string | null>(null);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("tab") === "register") setTab("register");
    setNext(safeNext());
  }, []);
  const perks = [
    { icon: ReceiptIcon, text: "Full order history with lab certificate details" },
    { icon: TruckIcon, text: "Live status and tracking numbers for every shipment" },
    { icon: BadgeCheckIcon, text: "Faster checkout with your saved details" },
  ];
  return (
    <Card className="mx-auto grid max-w-5xl gap-0 overflow-hidden py-0 shadow-xl md:grid-cols-2">
      <div className="relative isolate hidden flex-col justify-between gap-10 overflow-hidden bg-linear-to-br from-slate-50 to-blue-50/70 p-10 md:flex">
        <div className="absolute -top-24 -left-24 -z-10 size-80 rounded-full bg-blue-100/80 blur-3xl" />
        <div className="absolute -right-24 -bottom-24 -z-10 size-80 rounded-full bg-orange-100/70 blur-3xl" />
        <div>
          <p className="text-xs font-semibold tracking-[0.25em] text-amber-700 uppercase">Your collection</p>
          <h2 className="mt-3 font-heading text-3xl font-semibold tracking-tight text-balance">Every gem you own, in one place</h2>
        </div>
        <GemVisual image={showcase.image} tone={showcase.tone} cut={showcase.cut} label={gemAlt(showcase)} className="mx-auto w-48 rounded-2xl shadow-xl ring-1 ring-slate-900/10" />
        <ul className="flex flex-col gap-3">
          {perks.map((p) => (
            <li key={p.text} className="flex items-center gap-3 text-sm text-muted-foreground">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <p.icon className="size-4" />
              </span>
              {p.text}
            </li>
          ))}
        </ul>
      </div>
      <div className="p-6 sm:p-10">
        {next === "/checkout" && (
          <p className="mb-4 flex items-center gap-2 rounded-lg bg-amber-300/15 px-3 py-2 text-sm text-amber-800 ring-1 ring-amber-300/40">
            <LockIcon className="size-4 shrink-0" /> Sign in to continue to checkout. Your cart is saved.
          </p>
        )}
        <Tabs value={tab} onValueChange={(v) => setTab(v as string)}>
          <TabsList className="w-full bg-muted/70 p-1 ring-1 ring-foreground/5 group-data-horizontal/tabs:h-12">
            <TabsTrigger value="signin" className="gap-2 text-sm text-muted-foreground transition-all duration-300 hover:text-foreground data-active:bg-primary data-active:text-primary-foreground data-active:hover:text-primary-foreground data-active:shadow-md data-active:shadow-primary/20 [&_svg]:transition-colors data-active:[&_svg]:text-amber-300">
              <LogInIcon /> Sign in
            </TabsTrigger>
            <TabsTrigger value="register" className="gap-2 text-sm text-muted-foreground transition-all duration-300 hover:text-foreground data-active:bg-primary data-active:text-primary-foreground data-active:hover:text-primary-foreground data-active:shadow-md data-active:shadow-primary/20 [&_svg]:transition-colors data-active:[&_svg]:text-amber-300">
              <UserPlusIcon /> Create account
            </TabsTrigger>
          </TabsList>
          <TabsContent value="signin">
            <AuthForm mode="signin" />
          </TabsContent>
          <TabsContent value="register">
            <AuthForm mode="register" />
          </TabsContent>
        </Tabs>
      </div>
    </Card>
  );
}

export function AccountPage() {
  const user = useStore((s) => s.user);
  const orders = useStore((s) => s.orders);
  const price = usePrice();

  // After signing in, return to the page that asked for it (e.g. checkout).
  useEffect(() => {
    if (!user) return;
    const next = safeNext();
    if (next) window.location.href = next;
  }, [user]);

  const mine = user ? orders.filter((o) => o.email.toLowerCase() === user.email.toLowerCase()) : [];
  const paged = usePaged(mine, 5);

  if (!user) return <AuthScreen />;

  const spent = mine.reduce((s, o) => s + o.totalUsd, 0);
  const active = mine.filter((o) => o.status !== "delivered").length;
  const stats = [
    { label: "Orders", value: mine.length, icon: PackageIcon, tint: "bg-blue-500/10 text-blue-600" },
    { label: "In progress", value: active, icon: TruckIcon, tint: "bg-violet-500/10 text-violet-600" },
    { label: "Total spent", value: price(spent), icon: WalletIcon, tint: "bg-amber-500/15 text-amber-700" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <Card className="overflow-hidden py-0">
        <div className="relative isolate flex flex-wrap items-center gap-5 overflow-hidden border-b bg-linear-to-br from-slate-50 to-blue-50/70 p-6 sm:p-8">
          <div className="absolute -top-20 right-10 -z-10 size-64 rounded-full bg-blue-100/80 blur-3xl" />
          <span className="flex size-16 items-center justify-center rounded-lg bg-primary font-heading text-2xl font-semibold text-amber-300 uppercase shadow-lg shadow-primary/20">
            {user.name.charAt(0)}
          </span>
          <div className="flex-1">
            <p className="text-xs font-semibold tracking-[0.25em] text-amber-700 uppercase">Welcome back</p>
            <h2 className="font-heading text-2xl font-semibold">{user.name}</h2>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
          <Button variant="outline" className="bg-background" onClick={() => setState({ user: null })}>
            <LogOutIcon /> Sign out
          </Button>
        </div>
        <div className="grid divide-y sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {stats.map((s) => (
            <div key={s.label} className="flex items-center gap-4 p-6">
              <span className={cn("flex size-11 items-center justify-center rounded-lg", s.tint)}>
                <s.icon className="size-5" />
              </span>
              <div>
                <p className="text-sm text-muted-foreground">{s.label}</p>
                <p className="font-heading text-xl font-semibold">{s.value}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Order history</CardTitle>
          <CardDescription>Orders placed with {user.email}</CardDescription>
        </CardHeader>
        <CardContent>
          {mine.length ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Gems</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Tracking</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paged.rows.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="font-medium">{o.id}</TableCell>
                    <TableCell>{o.date}</TableCell>
                    <TableCell>{o.items.map((i) => i.name).join(", ")}</TableCell>
                    <TableCell>
                      <Badge className={cn("capitalize", statusStyle[o.status])}>{o.status}</Badge>
                    </TableCell>
                    <TableCell>{o.tracking || "-"}</TableCell>
                    <TableCell className="text-right font-medium">{price(o.totalUsd)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : null}
          {mine.length ? (
            <TablePagination paged={paged} label="orders" />
          ) : (
            <EmptyState
              size="sm"
              icon={PackageIcon}
              title="No orders yet"
              description="Your certified gems will appear here after checkout, with live status and tracking numbers."
            >
              <a href="/shop" className={cn(buttonVariants({ size: "lg", className: "h-10 px-5" }))}>
                Start shopping <ArrowRightIcon />
              </a>
            </EmptyState>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
