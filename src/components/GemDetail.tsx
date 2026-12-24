import { useState } from "react";
import { toast } from "sonner";
import { BadgeCheckIcon, FileTextIcon, MailIcon, MessageCircleIcon, ShoppingBagIcon, ZoomInIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { GemCard, StatusBadge } from "@/components/GemCard";
import { GemVisual } from "@/components/GemVisual";
import { cn } from "@/lib/utils";
import { gemAlt, type Gem } from "@/lib/gems";
import { addToCart, usePrice, useStore } from "@/lib/store";

const views = [
  { label: "Face up", className: "" },
  { label: "Daylight", className: "brightness-110 saturate-75" },
  { label: "Incandescent", className: "sepia-[.25] saturate-150" },
];

/** Photo gallery with a zoom dialog. Placeholder visuals stand in for the owner's photos. */
export function GemGallery({ gem }: { gem: Gem }) {
  const [view, setView] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const alt = gemAlt(gem);

  return (
    <div className="flex flex-col gap-3">
      <Dialog onOpenChange={() => setZoomed(false)}>
        <DialogTrigger
          render={
            <button className="group relative cursor-zoom-in overflow-hidden rounded-2xl ring-1 ring-foreground/10 outline-none focus-visible:ring-3 focus-visible:ring-ring/50" />
          }
        >
          <GemVisual tone={gem.tone} cut={gem.cut} label={alt} className={views[view].className} />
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
            className={cn("overflow-hidden rounded-xl outline-none", zoomed ? "cursor-zoom-out" : "cursor-zoom-in")}
          >
            <GemVisual
              tone={gem.tone}
              cut={gem.cut}
              label={alt}
              className={cn("transition-transform duration-300", views[view].className, zoomed && "scale-[2]")}
            />
          </button>
        </DialogContent>
      </Dialog>
      <div className="grid grid-cols-3 gap-3">
        {views.map((v, i) => (
          <button
            key={v.label}
            onClick={() => setView(i)}
            aria-pressed={view === i}
            className="cursor-pointer overflow-hidden rounded-xl text-xs text-muted-foreground ring-1 ring-foreground/10 outline-none aria-pressed:ring-2 aria-pressed:ring-primary focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <GemVisual tone={gem.tone} cut={gem.cut} label={`${alt}, ${v.label.toLowerCase()} view`} className={v.className} />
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
  const price = usePrice();
  const gem = inventory.find((g) => g.slug === seed.slug) ?? seed;
  const inCart = cart.includes(gem.slug);
  const enquiry = encodeURIComponent(`Hello, I'm interested in the ${gem.name} ${gem.carat} ct (${gem.certificate.lab} ${gem.certificate.number}).`);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <span className="font-heading text-3xl font-semibold">{price(gem.priceUsd)}</span>
        <StatusBadge status={gem.status} />
      </div>
      {gem.status === "available" ? (
        inCart ? (
          <a href="/checkout" className={cn(buttonVariants({ size: "lg", className: "h-11" }))}>
            In your cart. Go to checkout
          </a>
        ) : (
          <Button
            size="lg"
            className="h-11"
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
      <div className="grid grid-cols-2 gap-2">
        <a href={`https://wa.me/94770000000?text=${enquiry}`} className={cn(buttonVariants({ variant: "outline", size: "lg", className: "h-11" }))}>
          <MessageCircleIcon /> WhatsApp
        </a>
        <a href={`mailto:hello@example.com?subject=${encodeURIComponent(gem.name)}&body=${enquiry}`} className={cn(buttonVariants({ variant: "outline", size: "lg", className: "h-11" }))}>
          <MailIcon /> Email
        </a>
      </div>
    </div>
  );
}

/** Lab certificate viewer. In production this embeds the uploaded certificate PDF. */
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
      <DialogTrigger render={<Button variant="outline" />}>
        <FileTextIcon /> View certificate PDF
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{c.lab} report {c.number}</DialogTitle>
          <DialogDescription>Demo preview. The live site shows the certificate PDF the owner uploads.</DialogDescription>
        </DialogHeader>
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
            <GemVisual tone={gem.tone} cut={gem.cut} label={gemAlt(gem)} className="h-fit rounded-lg ring-1 ring-foreground/10" />
          </CardContent>
        </Card>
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
