import { useEffect, useState, type ComponentType, type FormEvent, type ReactNode } from "react";
import {
  ArrowLeftIcon,
  BarChart3Icon,
  ExternalLinkIcon,
  EyeIcon,
  EyeOffIcon,
  GemIcon,
  InfoIcon,
  KeyRoundIcon,
  LayoutDashboardIcon,
  LoaderCircleIcon,
  LockIcon,
  LogInIcon,
  LogOutIcon,
  MailIcon,
  MenuIcon,
  PackageIcon,
  PlusCircleIcon,
  SettingsIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
  TimerIcon,
  UsersIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/lib/gems";
import { useStore } from "@/lib/store";

export type AdminSection = "analytics" | "products" | "new-product" | "orders" | "customers" | "settings";

/** Colour + label per order status, shared by the order list and details pages. */
export const orderStatusStyle: Record<OrderStatus, string> = {
  pending: "bg-slate-500/10 text-slate-700",
  paid: "bg-blue-500/10 text-blue-700",
  packed: "bg-amber-500/15 text-amber-800",
  shipped: "bg-violet-500/10 text-violet-700",
  delivered: "bg-emerald-500/10 text-emerald-700",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge className={cn("capitalize", orderStatusStyle[status])}>{status}</Badge>;
}

export const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

function AdminLogin({ onLogin }: { onLogin: () => void }) {
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    // Demo only. The live site checks the admin role through Spring Security (JWT, BCrypt passwords).
    setBusy(true);
    setTimeout(onLogin, 400);
  };
  const tools = [
    { icon: GemIcon, title: "Inventory", text: "Add gems, photos and certificate PDFs" },
    { icon: PackageIcon, title: "Orders", text: "Update status and tracking numbers" },
    { icon: BarChart3Icon, title: "Reports", text: "Orders and revenue by month" },
  ];
  const security = [
    { icon: KeyRoundIcon, text: "Separate admin role" },
    { icon: ShieldAlertIcon, text: "Lockout after repeated failed logins" },
    { icon: TimerIcon, text: "Auto sign-out after 15 minutes idle" },
  ];

  return (
    <Card className="mx-auto grid max-w-5xl gap-0 overflow-hidden rounded-3xl py-0 shadow-xl shadow-slate-950/5 md:grid-cols-2">
      {/* Left: what the dashboard does + security */}
      <div className="relative isolate flex flex-col justify-between gap-10 overflow-hidden bg-slate-950 p-8 text-white sm:p-10">
        <div className="absolute -top-24 -left-24 -z-10 size-80 rounded-full bg-blue-600/30 blur-3xl" />
        <div className="absolute -right-24 -bottom-24 -z-10 size-80 rounded-full bg-amber-500/15 blur-3xl" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_1px_1px,var(--color-white)_1px,transparent_0)] bg-size-[24px_24px] opacity-[0.05]" />
        <div>
          <span className="flex size-12 items-center justify-center rounded-2xl bg-linear-to-br from-amber-200 via-amber-300 to-amber-500 text-slate-950 shadow-lg shadow-amber-500/20">
            <LayoutDashboardIcon className="size-6" />
          </span>
          <p className="mt-6 text-xs font-semibold tracking-[0.25em] text-amber-300 uppercase">Store admin</p>
          <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-balance">Run your gem store from one place</h2>
        </div>
        <ul className="flex flex-col gap-3">
          {tools.map((t) => (
            <li key={t.title} className="flex items-center gap-3 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-amber-300">
                <t.icon className="size-5" />
              </span>
              <span>
                <span className="block text-sm font-medium">{t.title}</span>
                <span className="block text-xs text-slate-400">{t.text}</span>
              </span>
            </li>
          ))}
        </ul>
        <ul className="flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-slate-400">
          {security.map((s) => (
            <li key={s.text} className="flex items-center gap-2">
              <s.icon className="size-3.5 text-emerald-400" /> {s.text}
            </li>
          ))}
        </ul>
      </div>

      {/* Right: form */}
      <form onSubmit={submit} className="flex flex-col justify-center gap-5 p-6 sm:p-10">
        <div>
          <Badge variant="secondary" className="mb-3 gap-1">
            <ShieldCheckIcon className="text-emerald-600" /> Secure area
          </Badge>
          <h2 className="font-heading text-2xl font-semibold tracking-tight">Admin sign in</h2>
          <p className="text-sm text-muted-foreground">Sign in with your owner or staff account.</p>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="admin-email">Email</Label>
          <div className="relative">
            <MailIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input id="admin-email" type="email" required autoComplete="username" className="h-11 pl-9" defaultValue="owner@example.com" />
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="admin-password">Password</Label>
          <div className="relative">
            <LockIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="admin-password"
              type={show ? "text" : "password"}
              required
              minLength={8}
              autoComplete="current-password"
              className="h-11 pr-11 pl-9"
              defaultValue="demo-password"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="absolute top-1/2 right-1.5 -translate-y-1/2 text-muted-foreground"
              aria-label={show ? "Hide password" : "Show password"}
              onClick={() => setShow((v) => !v)}
            >
              {show ? <EyeOffIcon /> : <EyeIcon />}
            </Button>
          </div>
        </div>
        <Button type="submit" size="lg" className="h-11 text-base shadow-lg shadow-primary/25" disabled={busy}>
          {busy ? <LoaderCircleIcon className="animate-spin" /> : <LogInIcon />} Sign in to dashboard
        </Button>
        <p className="flex items-start gap-2 rounded-xl bg-muted/60 px-3 py-2.5 text-xs text-muted-foreground">
          <InfoIcon className="mt-0.5 size-3.5 shrink-0" /> Demo: the fields are pre-filled, just press Sign in.
        </p>
        <a href="/" className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
          <ArrowLeftIcon className="size-4" /> Back to the store
        </a>
      </form>
    </Card>
  );
}

function NavLinks({ active, onNavigate }: { active: AdminSection; onNavigate?: () => void }) {
  const inventory = useStore((s) => s.inventory);
  const orders = useStore((s) => s.orders);
  const toShip = orders.filter((o) => o.status === "paid" || o.status === "packed").length;
  const groups: { label: string; items: { key: AdminSection; href: string; label: string; icon: ComponentType<{ className?: string }>; count?: number }[] }[] = [
    { label: "Overview", items: [{ key: "analytics", href: "/admin", label: "Analytics", icon: BarChart3Icon }] },
    {
      label: "Catalog",
      items: [
        { key: "products", href: "/admin/products", label: "Products", icon: GemIcon, count: inventory.length },
        { key: "new-product", href: "/admin/products/new", label: "Add product", icon: PlusCircleIcon },
      ],
    },
    {
      label: "Sales",
      items: [
        { key: "orders", href: "/admin/orders", label: "Orders", icon: PackageIcon, count: toShip || undefined },
        { key: "customers", href: "/admin/customers", label: "Customers", icon: UsersIcon },
      ],
    },
    { label: "Store", items: [{ key: "settings", href: "/admin/settings", label: "Settings", icon: SettingsIcon }] },
  ];
  return (
    <nav className="flex flex-col gap-6" aria-label="Admin">
      {groups.map((g) => (
        <div key={g.label} className="flex flex-col gap-1">
          <p className="px-3 pb-1 text-[11px] font-semibold tracking-[0.2em] text-slate-500 uppercase">{g.label}</p>
          {g.items.map((it) => (
            <a
              key={it.key}
              href={it.href}
              onClick={onNavigate}
              aria-current={active === it.key ? "page" : undefined}
              className="group flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-300 transition-colors hover:bg-white/5 hover:text-white aria-[current=page]:bg-white/10 aria-[current=page]:font-medium aria-[current=page]:text-white"
            >
              <it.icon className="size-4 text-slate-400 transition-colors group-hover:text-amber-300 group-aria-[current=page]:text-amber-300" />
              <span className="flex-1">{it.label}</span>
              {it.count !== undefined && (
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-slate-200 tabular-nums">{it.count}</span>
              )}
            </a>
          ))}
        </div>
      ))}
    </nav>
  );
}

function Sidebar({ active, onSignOut, onNavigate }: { active: AdminSection; onSignOut: () => void; onNavigate?: () => void }) {
  return (
    <div className="relative isolate flex h-full flex-col gap-8 overflow-hidden bg-slate-950 p-4 text-white">
      <div className="absolute -top-24 -left-24 -z-10 size-72 rounded-full bg-blue-600/20 blur-3xl" />
      <a href="/admin" className="flex items-center gap-2.5 px-2 pt-2">
        <span className="flex size-9 items-center justify-center rounded-xl bg-linear-to-br from-amber-200 via-amber-300 to-amber-500 text-slate-950">
          <GemIcon className="size-5" />
        </span>
        <span className="flex flex-col leading-none">
          <span className="font-heading font-semibold">Nuwan Gems</span>
          <span className="mt-1 text-[10px] font-medium tracking-[0.2em] text-amber-300 uppercase">Admin</span>
        </span>
      </a>
      <div className="flex-1 overflow-y-auto">
        <NavLinks active={active} onNavigate={onNavigate} />
      </div>
      <div className="flex flex-col gap-2 border-t border-white/10 pt-4">
        <a href="/" className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white">
          <ExternalLinkIcon className="size-4 text-slate-400" /> View store
        </a>
        <div className="flex items-center gap-3 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
          <span className="flex size-9 items-center justify-center rounded-full bg-linear-to-br from-amber-200 to-amber-500 font-heading font-semibold text-slate-950">N</span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-medium">Store owner</span>
            <span className="truncate text-xs text-slate-400">owner@example.com</span>
          </span>
          <Button variant="ghost" size="icon-sm" className="text-slate-400 hover:bg-white/10 hover:text-white" aria-label="Sign out" onClick={onSignOut}>
            <LogOutIcon />
          </Button>
        </div>
      </div>
    </div>
  );
}

/**
 * Every admin page renders inside this shell: sign-in gate, sidebar navigation,
 * page header and the inactivity sign-out (minutes set on the Settings page).
 */
export function AdminShell({
  active,
  title,
  description,
  actions,
  back,
  children,
}: {
  active: AdminSection;
  title: string;
  description?: string;
  actions?: ReactNode;
  back?: { href: string; label: string };
  children: ReactNode;
}) {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const idleMinutes = useStore((s) => s.settings.idleMinutes);

  useEffect(() => setAuthed(sessionStorage.getItem("gem-admin") === "1"), []);

  function login() {
    sessionStorage.setItem("gem-admin", "1");
    setAuthed(true);
  }
  function logout() {
    sessionStorage.removeItem("gem-admin");
    setAuthed(false);
  }

  // Auto sign-out after inactivity.
  useEffect(() => {
    if (!authed) return;
    const limit = idleMinutes * 60 * 1000;
    let timer = window.setTimeout(logout, limit);
    const reset = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(logout, limit);
    };
    const events = ["mousemove", "keydown", "click", "scroll"];
    events.forEach((e) => window.addEventListener(e, reset));
    return () => {
      window.clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, reset));
    };
  }, [authed, idleMinutes]);

  if (authed === null) {
    return (
      <div className="flex min-h-screen items-center justify-center text-muted-foreground">
        <LoaderCircleIcon className="size-6 animate-spin" />
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-slate-100 p-4 sm:p-8">
        <div className="absolute -top-40 -left-40 -z-10 size-[32rem] rounded-full bg-blue-500/15 blur-3xl" />
        <div className="absolute -right-40 -bottom-40 -z-10 size-[32rem] rounded-full bg-amber-400/15 blur-3xl" />
        <div className="w-full">
          <AdminLogin onLogin={login} />
        </div>
      </div>
    );
  }

  return (
    <div className="lg:grid lg:min-h-screen lg:grid-cols-[16rem_1fr]">
      <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-screen">
        <Sidebar active={active} onSignOut={logout} />
      </aside>
      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b bg-background/90 px-4 py-3 backdrop-blur sm:px-8 lg:hidden">
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger render={<Button variant="outline" size="icon" aria-label="Open admin menu" />}>
              <MenuIcon />
            </SheetTrigger>
            <SheetContent side="left" className="w-72 border-0 p-0">
              <SheetHeader className="sr-only">
                <SheetTitle>Admin menu</SheetTitle>
              </SheetHeader>
              <Sidebar active={active} onSignOut={logout} onNavigate={() => setMenuOpen(false)} />
            </SheetContent>
          </Sheet>
          <span className="font-heading font-semibold">Nuwan Gems admin</span>
        </header>
        <main className="flex flex-col gap-6 px-4 py-6 sm:px-8 sm:py-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              {back && (
                <a href={back.href} className="mb-2 flex w-fit cursor-pointer items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
                  <ArrowLeftIcon className="size-4" /> {back.label}
                </a>
              )}
              <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
              {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}

/** Rounded section card used across the admin pages. */
export function Panel({ title, description, action, children, className }: { title?: string; description?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("min-w-0 rounded-3xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6", className)}>
      {(title || action) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h2 className="font-heading text-lg font-semibold">{title}</h2>}
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

