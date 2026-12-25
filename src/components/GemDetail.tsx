import { useState } from "react";
import { toast } from "sonner";
import {
  BadgeCheckIcon,
  ExternalLinkIcon,
  FileTextIcon,
  ListIcon,
  MailIcon,
  PackageCheckIcon,
  RotateCcwIcon,
  ShieldCheckIcon,
  ShoppingBagIcon,
  StoreIcon,
  TruckIcon,
  ZoomInIcon,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { GemCard, statusDot } from "@/components/GemCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GemVisual } from "@/components/GemVisual";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { cn } from "@/lib/utils";
import { gemAlt, type Gem } from "@/lib/gems";
import { addToCart, formatPrice, usePrice, useStore } from "@/lib/store";

const views = [
  { label: "Face up", className: "" },
  { label: "Daylight", className: "brightness-110 saturate-75" },
  { label: "Incandescent", className: "sepia-[.25] saturate-150" },
];

/** Photo gallery with lighting preview modes and a zoom dialog. */
export function GemGallery({ gem }: { gem: Gem }) {
  const [view, setView] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const alt = gemAlt(gem);

  return (
    <div className="flex flex-col gap-3">
      <Dialog onOpenChange={() => setZoomed(false)}>
        <DialogTrigger
          render={
            <button className="group relative cursor-zoom-in overflow-hidden rounded-xl shadow-xl shadow-slate-900/5 ring-1 ring-foreground/10 outline-none focus-visible:ring-3 focus-visible:ring-ring/50" />
          }
        >
          <GemVisual image={gem.image} tone={gem.tone} cut={gem.cut} label={alt} className={views[view].className} />
          <span className={cn(buttonVariants({ variant: "secondary", size: "sm", className: "absolute right-3 bottom-3" }))}>
            <ZoomInIcon /> Zoom
          </span>
        </DialogTrigger>
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>{gem.name} · {gem.carat} ct</DialogTitle>
            <DialogDescription>Click the image to zoom in and out.</DialogDescription>
          </DialogHeader>
          <button
            onClick={() => setZoomed((z) => !z)}
            className={cn("overflow-hidden rounded-lg bg-muted/40 outline-none", zoomed ? "cursor-zoom-out" : "cursor-zoom-in")}
          >
            {gem.image ? (
              <img
                src={gem.image}
                alt={alt}
                className={cn("mx-auto max-h-[75vh] w-full object-contain transition-transform duration-300", views[view].className, zoomed && "scale-[2]")}
              />
            ) : (
              <GemVisual
                tone={gem.tone}
                cut={gem.cut}
                label={alt}
                className={cn("transition-transform duration-300", views[view].className, zoomed && "scale-[2]")}
              />
            )}
          </button>
        </DialogContent>
      </Dialog>
      <div className="grid grid-cols-3 gap-3">
        {views.map((v, i) => (
          <button
            key={v.label}
            onClick={() => setView(i)}
            aria-pressed={view === i}
            className="cursor-pointer overflow-hidden rounded-lg bg-card text-xs font-medium text-muted-foreground ring-1 ring-foreground/10 transition outline-none hover:-translate-y-0.5 hover:shadow-md aria-pressed:text-primary aria-pressed:ring-2 aria-pressed:ring-primary focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <GemVisual image={gem.image} tone={gem.tone} cut={gem.cut} label={`${alt}, ${v.label.toLowerCase()} view`} className={v.className} />
            <span className="block py-1.5">{v.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** Price, availability, add to cart and enquiry links. Reads live status from the inventory. */
export function GemBuyBox({ gem: seed }: { gem: Gem }) {
  const inventory = useStore((s) => s.inventory);
  const cart = useStore((s) => s.cart);
  const currency = useStore((s) => s.currency);
  const rates = useStore((s) => s.rates);
  const price = usePrice();
  const gem = inventory.find((g) => g.slug === seed.slug) ?? seed;
  const inCart = cart.includes(gem.slug);
  const status = statusDot[gem.status];
  const other = formatPrice(gem.priceUsd, "USD", rates);
  const enquiry = encodeURIComponent(`Hello, I'm interested in the ${gem.name} ${gem.carat} ct (${gem.certificate.lab} ${gem.certificate.number}).`);
  const trust = [
    { icon: BadgeCheckIcon, label: "Lab certified" },
    { icon: TruckIcon, label: "Insured shipping" },
    { icon: ShieldCheckIcon, label: "Secure payment" },
  ];

  return (
    <div className="relative isolate overflow-hidden rounded-xl bg-card p-5 shadow-xl shadow-slate-900/5 ring-1 ring-foreground/10 sm:p-7">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">Price</span>
        <span className="flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium">
          <span className="relative flex size-2">
            {gem.status === "available" && <span className={cn("absolute inline-flex size-full animate-ping rounded-full opacity-60", status.dot)} />}
            <span className={cn("relative inline-flex size-2 rounded-full", status.dot)} />
          </span>
          <span className={status.text}>{status.label}</span>
        </span>
      </div>
      <p className={cn("mt-1 font-heading text-4xl font-semibold tracking-tight", gem.status === "sold" && "text-muted-foreground line-through")}>
        {price(gem.priceUsd)}
      </p>
      <p className="mt-1 text-sm text-muted-foreground">
        {currency !== "USD" && <>≈ {other} · </>}includes certificate and insured delivery
      </p>

      <div className="mt-6 flex flex-col gap-3">
        {gem.status === "available" ? (
          inCart ? (
            <a href="/checkout" className={cn(buttonVariants({ size: "lg", className: "h-12 text-base" }))}>
              <ShoppingBagIcon /> In your cart. Go to checkout
            </a>
          ) : (
            <Button
              size="lg"
              className="h-12 text-base shadow-lg shadow-primary/25"
              onClick={() => {
                addToCart(gem.slug);
                toast.success(`${gem.name} added to cart`, { action: { label: "Checkout", onClick: () => (window.location.href = "/checkout") } });
              }}
            >
              <ShoppingBagIcon /> Add to cart
            </Button>
          )
        ) : (
          <Alert>
            <AlertTitle>{gem.status === "sold" ? "This gem has been sold" : "This gem is reserved"}</AlertTitle>
            <AlertDescription>Message us on WhatsApp and we'll find you a similar stone.</AlertDescription>
          </Alert>
        )}
        <div className="grid grid-cols-2 gap-3">
          <a
            href={`https://wa.me/261340000000?text=${enquiry}`}
            className={cn(buttonVariants({ variant: "outline", size: "lg", className: "h-11 hover:border-emerald-500/40 hover:bg-emerald-500/5 hover:text-emerald-700" }))}
          >
            <WhatsAppIcon className="size-5" /> WhatsApp
          </a>
          <a
            href={`mailto:hello@example.com?subject=${encodeURIComponent(gem.name)}&body=${enquiry}`}
            className={cn(buttonVariants({ variant: "outline", size: "lg", className: "h-11" }))}
          >
            <MailIcon /> Email
          </a>
        </div>
      </div>

      <Separator className="my-5" />
      <ul className="grid grid-cols-3 gap-2 text-center">
        {trust.map((t) => (
          <li key={t.label} className="flex flex-col items-center gap-1.5 text-xs text-muted-foreground">
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <t.icon className="size-4" />
            </span>
            {t.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Specifications, certificate and shipping tabs. Panels stay mounted so search engines read every tab. */
export function GemInfoTabs({ gem, specs }: { gem: Gem; specs: [string, string][] }) {
  const c = gem.certificate;
  const trigger =
    "h-10 cursor-pointer gap-2 px-3 text-sm text-muted-foreground hover:text-foreground data-active:bg-primary data-active:text-primary-foreground data-active:shadow-md data-active:hover:text-primary-foreground data-active:[&_svg]:text-amber-300";
  const shipping = [
    { icon: TruckIcon, title: "Insured worldwide delivery", text: "Tracked DHL or FedEx, 3–6 working days. Fully insured until it reaches you." },
    { icon: StoreIcon, title: "Showroom pickup", text: "Collect free from our Antananarivo showroom with photo ID." },
    { icon: PackageCheckIcon, title: "Packed with its certificate", text: "Every gem ships in a sealed gem box with the original lab report." },
    { icon: RotateCcwIcon, title: "Returns", text: "The owner's returns policy goes here (placeholder text for the demo)." },
  ];
  return (
    <Tabs defaultValue="specs" className="gap-4">
      <TabsList className="w-full justify-start overflow-x-auto bg-muted/70 p-1 ring-1 ring-foreground/5 group-data-horizontal/tabs:h-12">
        <TabsTrigger value="specs" className={trigger}>
          <ListIcon /> Specifications
        </TabsTrigger>
        <TabsTrigger value="certificate" className={trigger}>
          <BadgeCheckIcon /> Certificate
        </TabsTrigger>
        <TabsTrigger value="shipping" className={trigger}>
          <TruckIcon /> Shipping
        </TabsTrigger>
      </TabsList>

      <TabsContent value="specs" keepMounted className="data-hidden:hidden">
        <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
          <dl className="grid sm:grid-cols-2">
            {specs.map(([k, v], i) => (
              <div key={k} className={cn("flex flex-col gap-0.5 border-b px-4 py-3", i % 4 < 2 ? "bg-muted/40" : "bg-card")}>
                <dt className="text-xs text-muted-foreground">{k}</dt>
                <dd className="font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </TabsContent>

      <TabsContent value="certificate" keepMounted className="data-hidden:hidden">
        <div className="relative isolate overflow-hidden rounded-xl bg-linear-to-br from-slate-50 to-blue-50/70 ring-1 ring-slate-900/5 p-6">
          <div className="absolute -top-16 -right-16 -z-10 size-48 rounded-full bg-blue-200/50 blur-3xl" />
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex size-12 items-center justify-center rounded-lg bg-primary text-amber-300">
                <BadgeCheckIcon className="size-6" />
              </span>
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-amber-700 uppercase">{c.lab} gemstone report</p>
                <p className="font-heading text-xl font-semibold">{c.number}</p>
              </div>
            </div>
            <CertificateViewer gem={gem} />
          </div>
          <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
            {[
              ["Identification", c.identification],
              ["Report date", c.date],
              ["Lab comments", c.comments],
              ["Treatment", gem.treatment],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-xs text-muted-foreground">Verify report {c.number} on the {c.lab} website.</p>
        </div>
      </TabsContent>

      <TabsContent value="shipping" keepMounted className="data-hidden:hidden">
        <div className="grid gap-3 sm:grid-cols-2">
          {shipping.map((s) => (
            <div key={s.title} className="flex gap-3 rounded-lg p-4 ring-1 ring-foreground/10">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <s.icon className="size-5" />
              </span>
              <div>
                <p className="font-medium">{s.title}</p>
                <p className="text-sm text-muted-foreground">{s.text}</p>
              </div>
            </div>
          ))}
        </div>
      </TabsContent>
    </Tabs>
  );
}

/** Lab certificate viewer. Displays the uploaded certificate image/SVG when available, or a report summary. */
export function CertificateViewer({ gem }: { gem: Gem }) {
  const c = gem.certificate;
  const rows = [
    ["Report number", c.number],
    ["Date", c.date],
    ["Identification", c.identification],
    ["Weight", `${gem.carat} ct`],
    ["Shape & cut", gem.cut],
    ["Measurements", gem.dimensions],
    ["Colour", gem.colour],
    ["Origin", gem.origin],
    ["Comments", c.comments],
  ];
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" className="bg-background" />}>
        <FileTextIcon /> {c.image ? "View certificate" : "View certificate PDF"}
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{c.lab} report {c.number}</DialogTitle>
          <DialogDescription>
            {c.image ? `Official ${c.lab} gemological identification report.` : "Demo preview. The live site shows the certificate PDF the owner uploads."}
          </DialogDescription>
        </DialogHeader>
        {c.image ? (
          <div className="flex flex-col gap-3">
            <div className="overflow-hidden rounded-lg border bg-[#FCFAF6] shadow-sm">
              <img src={c.image} alt={`${c.lab} Gemstone Identification Report ${c.number}`} className="h-auto w-full" />
            </div>
            <a
              href={c.image}
              target="_blank"
              rel="noreferrer"
              className={cn(buttonVariants({ variant: "outline", size: "sm", className: "ml-auto w-fit" }))}
            >
              <ExternalLinkIcon /> Open full report
            </a>
          </div>
        ) : (
          <Card className="bg-muted/40">
            <CardContent className="grid gap-6 sm:grid-cols-[1fr_9rem]">
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-2 font-heading text-lg font-semibold">
                  <BadgeCheckIcon className="text-primary" /> {c.lab} Gemstone Report
                </div>
                <Separator />
                <dl className="grid grid-cols-[8rem_1fr] gap-x-4 gap-y-2">
                  {rows.map(([k, v]) => (
                    <div key={k} className="contents">
                      <dt className="text-muted-foreground">{k}</dt>
                      <dd className="font-medium">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <GemVisual image={gem.image} tone={gem.tone} cut={gem.cut} label={gemAlt(gem)} className="h-fit rounded-lg ring-1 ring-foreground/10" />
            </CardContent>
          </Card>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function RelatedGems({ gem }: { gem: Gem }) {
  const inventory = useStore((s) => s.inventory);
  const related = [
    ...inventory.filter((g) => g.slug !== gem.slug && g.type === gem.type),
    ...inventory.filter((g) => g.slug !== gem.slug && g.type !== gem.type),
  ]
    .filter((g) => g.status !== "sold")
    .slice(0, 4);
  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
      {related.map((g) => (
        <GemCard key={g.slug} gem={g} />
      ))}
    </div>
  );
}
