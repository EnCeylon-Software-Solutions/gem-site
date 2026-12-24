import { useEffect, useState, type FormEvent } from "react";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import { toast } from "sonner";
import { DollarSignIcon, GemIcon, LogOutIcon, PackageIcon, PencilIcon, PlusIcon, RotateCcwIcon, ShieldCheckIcon, Trash2Icon, UsersIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GemVisual } from "@/components/GemVisual";
import { GemForm } from "@/components/admin/GemForm";
import { EmptyState } from "@/components/EmptyState";
import { gemAlt, monthlySales, type GemStatus, type OrderStatus } from "@/lib/gems";
import { formatPrice, resetDemo, setState, useStore } from "@/lib/store";

const usd = (n: number) => formatPrice(n, "USD", 1);
const GEM_STATUSES: GemStatus[] = ["available", "reserved", "sold"];
const ORDER_STATUSES: OrderStatus[] = ["pending", "paid", "packed", "shipped", "delivered"];
const chartConfig = { revenue: { label: "Revenue (USD)", color: "var(--chart-3)" } } satisfies ChartConfig;
const IDLE_LIMIT_MS = 15 * 60 * 1000;

function StatusSelect<T extends string>({ value, options, onChange, label }: { value: T; options: T[]; onChange: (v: T) => void; label: string }) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as T)}>
      <SelectTrigger size="sm" aria-label={label} className="capitalize"><SelectValue /></SelectTrigger>
      <SelectContent>
        {options.map((o) => <SelectItem key={o} value={o} className="capitalize">{o}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}

function Inventory() {
  const inventory = useStore((s) => s.inventory);
  const update = (slug: string, patch: Partial<(typeof inventory)[number]>) =>
    setState((s) => ({ inventory: s.inventory.map((g) => (g.slug === slug ? { ...g, ...patch } : g)) }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Gem inventory</CardTitle>
        <CardDescription>{inventory.length} gems · {inventory.filter((g) => g.status === "available").length} available</CardDescription>
        <CardAction>
          <GemForm
            trigger={<Button><PlusIcon /> Add gem</Button>}
            onSave={(g) => {
              setState((s) => ({ inventory: [g, ...s.inventory.filter((x) => x.slug !== g.slug)] }));
              toast.success(`${g.name} added to the store`);
            }}
          />
        </CardAction>
      </CardHeader>
      <CardContent>
        {inventory.length ? (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Gem</TableHead>
              <TableHead>Certificate</TableHead>
              <TableHead>Treatment</TableHead>
              <TableHead className="text-right">Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {inventory.map((g) => (
              <TableRow key={g.slug}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <GemVisual tone={g.tone} cut={g.cut} label={gemAlt(g)} className="size-10 shrink-0 rounded-md" />
                    <div>
                      <a href={`/gems/${g.slug}`} className="font-medium hover:underline">{g.name}</a>
                      <p className="text-xs text-muted-foreground">{g.carat} ct · {g.cut} · {g.colour}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>{g.certificate.lab} {g.certificate.number}</TableCell>
                <TableCell>{g.treatment}</TableCell>
                <TableCell className="text-right">{usd(g.priceUsd)}</TableCell>
                <TableCell>
                  <StatusSelect label={`Status of ${g.name}`} value={g.status} options={GEM_STATUSES} onChange={(status) => update(g.slug, { status })} />
                </TableCell>
                <TableCell className="text-right">
                  <GemForm
                    gem={g}
                    trigger={<Button variant="ghost" size="icon-sm" aria-label={`Edit ${g.name}`}><PencilIcon /></Button>}
                    onSave={(next) => { update(g.slug, next); toast.success("Gem updated"); }}
                  />
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Remove ${g.name}`}
                    onClick={() => {
                      setState((s) => ({ inventory: s.inventory.filter((x) => x.slug !== g.slug) }));
                      toast(`${g.name} removed`);
                    }}
                  >
                    <Trash2Icon />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        ) : (
          <EmptyState size="sm" icon={GemIcon} title="No gems listed yet" description="Add your first gem with its photos, specifications and certificate PDF. It appears in the shop straight away.">
            <GemForm
              trigger={<Button size="lg" className="h-10 px-5"><PlusIcon /> Add your first gem</Button>}
              onSave={(g) => {
                setState((s) => ({ inventory: [g, ...s.inventory] }));
                toast.success(`${g.name} added to the store`);
              }}
            />
          </EmptyState>
        )}
      </CardContent>
    </Card>
  );
}

function Orders() {
  const orders = useStore((s) => s.orders);
  const update = (id: string, patch: Partial<(typeof orders)[number]>) =>
    setState((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, ...patch } : o)) }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Orders</CardTitle>
        <CardDescription>Customers get an email each time the status changes.</CardDescription>
      </CardHeader>
      <CardContent>
        {orders.length ? (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Gems</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Tracking number</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((o) => (
              <TableRow key={o.id}>
                <TableCell className="font-medium">{o.id}</TableCell>
                <TableCell>{o.date}</TableCell>
                <TableCell>
                  {o.customer}
                  <p className="text-xs text-muted-foreground">{o.country}</p>
                </TableCell>
                <TableCell>{o.items.map((i) => i.name).join(", ")}</TableCell>
                <TableCell className="text-right">{usd(o.totalUsd)}</TableCell>
                <TableCell>
                  <StatusSelect
                    label={`Status of ${o.id}`}
                    value={o.status}
                    options={ORDER_STATUSES}
                    onChange={(status) => { update(o.id, { status }); toast.success(`${o.id} marked ${status}`); }}
                  />
                </TableCell>
                <TableCell>
                  <Input
                    key={o.id + o.tracking}
                    className="h-7 w-48"
                    placeholder="Add tracking number"
                    defaultValue={o.tracking}
                    onBlur={(e) => e.target.value !== o.tracking && update(o.id, { tracking: e.target.value })}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        ) : (
          <EmptyState size="sm" icon={PackageIcon} title="No orders yet" description="New orders appear here as soon as a customer pays, ready for you to pack and ship." tone="from-violet-200 via-purple-500 to-purple-900" />
        )}
      </CardContent>
    </Card>
  );
}

function Customers() {
  const orders = useStore((s) => s.orders);
  const customers = Object.values(
    orders.reduce<Record<string, { name: string; email: string; country: string; orders: number; spent: number }>>((acc, o) => {
      const c = (acc[o.email] ??= { name: o.customer, email: o.email, country: o.country, orders: 0, spent: 0 });
      c.orders += 1;
      c.spent += o.totalUsd;
      return acc;
    }, {}),
  );
  return (
    <Card>
      <CardHeader>
        <CardTitle>Customers</CardTitle>
        <CardDescription>{customers.length} customers</CardDescription>
      </CardHeader>
      <CardContent>
        {customers.length ? (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Country</TableHead>
              <TableHead className="text-right">Orders</TableHead>
              <TableHead className="text-right">Total spent</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {customers.map((c) => (
              <TableRow key={c.email}>
                <TableCell className="font-medium">{c.name}</TableCell>
                <TableCell>{c.email}</TableCell>
                <TableCell>{c.country}</TableCell>
                <TableCell className="text-right">{c.orders}</TableCell>
                <TableCell className="text-right">{usd(c.spent)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        ) : (
          <EmptyState size="sm" icon={UsersIcon} title="No customers yet" description="Customers are listed here after their first order, with their country and total spent." tone="from-emerald-300 via-teal-600 to-slate-900" />
        )}
      </CardContent>
    </Card>
  );
}

function Reports() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Sales report</CardTitle>
        <CardDescription>Orders and revenue by month, July – December 2026</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6 lg:grid-cols-[1fr_18rem]">
        <ChartContainer config={chartConfig} className="aspect-auto h-72 w-full">
          <BarChart data={monthlySales} accessibilityLayer>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="revenue" fill="var(--color-revenue)" radius={6} />
          </BarChart>
        </ChartContainer>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Month</TableHead>
              <TableHead className="text-right">Orders</TableHead>
              <TableHead className="text-right">Revenue</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {monthlySales.map((m) => (
              <TableRow key={m.month}>
                <TableCell>{m.month}</TableCell>
                <TableCell className="text-right">{m.orders}</TableCell>
                <TableCell className="text-right">{usd(m.revenue)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function Settings() {
  const rate = useStore((s) => s.rate);
  const [value, setValue] = useState(String(rate));
  useEffect(() => setValue(String(rate)), [rate]);
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Exchange rate</CardTitle>
          <CardDescription>Used to show LKR prices on the storefront. Gem prices are stored in USD.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <Label htmlFor="rate">LKR per 1 USD</Label>
          <Input id="rate" type="number" min="1" step="0.01" value={value} onChange={(e) => setValue(e.target.value)} />
          <p className="text-sm text-muted-foreground">Example: USD 1,000 = LKR {Math.round(1000 * Number(value || 0)).toLocaleString("en-US")}</p>
        </CardContent>
        <CardFooter className="border-t pt-4 pb-4">
          <Button onClick={() => { setState({ rate: Number(value) }); toast.success("Exchange rate updated"); }}>Save rate</Button>
        </CardFooter>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Demo data</CardTitle>
          <CardDescription>Restore the sample gems, orders and settings. Also empties the cart and signs out the demo customer.</CardDescription>
        </CardHeader>
        <CardFooter className="border-t pt-4 pb-4">
          <Button variant="destructive" onClick={() => { resetDemo(); toast("Demo data reset"); }}>
            <RotateCcwIcon /> Reset demo
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

function AdminLogin({ onLogin }: { onLogin: () => void }) {
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onLogin();
  };
  return (
    <form onSubmit={submit} className="mx-auto max-w-sm">
      <Card>
        <CardHeader>
          <ShieldCheckIcon className="mb-2 size-8 text-primary" />
          <CardTitle>Admin sign in</CardTitle>
          <CardDescription>Separate admin role, strong passwords, lockout after repeated failed logins and auto-logout after 15 minutes idle.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="admin-email">Email</Label>
            <Input id="admin-email" type="email" required defaultValue="owner@example.com" />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="admin-password">Password</Label>
            <Input id="admin-password" type="password" required defaultValue="demo-password" />
          </div>
        </CardContent>
        <CardFooter className="flex-col gap-2 border-t pt-4 pb-4">
          <Button type="submit" className="w-full">Sign in</Button>
          <p className="text-xs text-muted-foreground">Demo: press Sign in, the fields are pre-filled.</p>
        </CardFooter>
      </Card>
    </form>
  );
}

export function AdminDashboard() {
  const [authed, setAuthed] = useState(false);
  const inventory = useStore((s) => s.inventory);
  const orders = useStore((s) => s.orders);

  useEffect(() => setAuthed(sessionStorage.getItem("gem-admin") === "1"), []);

  // Auto-logout after inactivity.
  useEffect(() => {
    if (!authed) return;
    let timer = window.setTimeout(logout, IDLE_LIMIT_MS);
    const reset = () => { window.clearTimeout(timer); timer = window.setTimeout(logout, IDLE_LIMIT_MS); };
    const events = ["mousemove", "keydown", "click", "scroll"];
    events.forEach((e) => window.addEventListener(e, reset));
    return () => { window.clearTimeout(timer); events.forEach((e) => window.removeEventListener(e, reset)); };
  }, [authed]);

  function login() { sessionStorage.setItem("gem-admin", "1"); setAuthed(true); }
  function logout() { sessionStorage.removeItem("gem-admin"); setAuthed(false); }

  if (!authed) return <AdminLogin onLogin={login} />;

  const revenue = orders.reduce((s, o) => s + o.totalUsd, 0);
  const stats = [
    { label: "Gems listed", value: inventory.length, icon: GemIcon },
    { label: "Available", value: inventory.filter((g) => g.status === "available").length, icon: PackageIcon },
    { label: "Orders", value: orders.length, icon: UsersIcon },
    { label: "Revenue", value: usd(revenue), icon: DollarSignIcon },
  ];

  return (
    <div className="flex flex-col gap-6">
      <Alert>
        <AlertTitle>Demo dashboard</AlertTitle>
        <AlertDescription>Changes are saved in this browser only and show up straight away on the storefront. The live site saves them through the Spring Boot API.</AlertDescription>
      </Alert>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} size="sm">
            <CardHeader>
              <CardDescription>{s.label}</CardDescription>
              <CardTitle className="text-2xl">{s.value}</CardTitle>
              <CardAction><s.icon className="size-4 text-muted-foreground" /></CardAction>
            </CardHeader>
          </Card>
        ))}
      </div>
      <Tabs defaultValue="inventory">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <TabsList>
            <TabsTrigger value="inventory">Inventory</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="customers">Customers</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>
          <Button variant="ghost" onClick={logout}><LogOutIcon /> Sign out</Button>
        </div>
        <TabsContent value="inventory"><Inventory /></TabsContent>
        <TabsContent value="orders"><Orders /></TabsContent>
        <TabsContent value="customers"><Customers /></TabsContent>
        <TabsContent value="reports"><Reports /></TabsContent>
        <TabsContent value="settings"><Settings /></TabsContent>
      </Tabs>
    </div>
  );
}
