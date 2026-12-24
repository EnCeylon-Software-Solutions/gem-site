import { ArrowUpRightIcon, BadgeCheckIcon, EyeIcon, MapPinIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardTitle } from "@/components/ui/card";
import { GemVisual } from "@/components/GemVisual";
import { cn } from "@/lib/utils";
import { gemAlt, type Gem } from "@/lib/gems";
import { usePrice } from "@/lib/store";

export function StatusBadge({ status }: { status: Gem["status"] }) {
  if (status === "available") return <Badge variant="secondary">Available</Badge>;
  if (status === "reserved") return <Badge variant="outline">Reserved</Badge>;
  return <Badge variant="destructive">Sold</Badge>;
}

export const statusDot: Record<Gem["status"], { label: string; dot: string; text: string }> = {
  available: { label: "Available", dot: "bg-emerald-500", text: "text-emerald-700" },
  reserved: { label: "Reserved", dot: "bg-amber-500", text: "text-amber-700" },
  sold: { label: "Sold", dot: "bg-red-500", text: "text-red-700" },
};

export function GemCard({ gem }: { gem: Gem }) {
  const price = usePrice();
  const status = statusDot[gem.status];
  const sold = gem.status === "sold";

  return (
    <a
      href={`/gems/${gem.slug}`}
      className="group block h-full cursor-pointer rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <Card className="h-full gap-0 rounded-2xl py-0 transition duration-300 group-hover:-translate-y-1.5 group-hover:shadow-2xl group-hover:shadow-primary/10 group-hover:ring-primary/30">
        {/* Image */}
        <div className="p-2">
          <div className="relative overflow-hidden rounded-xl bg-muted/40">
            <GemVisual
              tone={gem.tone}
              cut={gem.cut}
              label={gemAlt(gem)}
              className={cn("transition duration-700 group-hover:scale-110 group-hover:rotate-3", sold && "opacity-60 grayscale")}
            />
            {/* Shine sweep on hover */}
            <div className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-linear-to-r from-transparent via-white/40 to-transparent transition-all duration-700 group-hover:left-full" />

            <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
              <Badge className="gap-1 bg-slate-950/85 text-white backdrop-blur">
                <BadgeCheckIcon className="text-amber-300" /> {gem.certificate.lab}
              </Badge>
              {gem.treatment === "Unheated" && (
                <Badge className="bg-amber-300 text-slate-950">Unheated</Badge>
              )}
            </div>

            <span className="absolute right-2.5 bottom-2.5 flex items-center gap-1.5 rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium shadow-sm backdrop-blur transition-opacity duration-300 sm:group-hover:opacity-0">
              <span className="relative flex size-2">
                {gem.status === "available" && <span className={cn("absolute inline-flex size-full animate-ping rounded-full opacity-60", status.dot)} />}
                <span className={cn("relative inline-flex size-2 rounded-full", status.dot)} />
              </span>
              <span className={status.text}>{status.label}</span>
            </span>

            <span className="absolute inset-x-0 bottom-0 hidden translate-y-full items-center justify-center gap-1.5 bg-linear-to-t from-slate-950/70 to-transparent pt-10 pb-3 text-sm font-medium text-white transition-transform duration-300 group-hover:translate-y-0 sm:flex">
              <EyeIcon className="size-4" /> View details
            </span>
          </div>
        </div>

        {/* Details */}
        <CardContent className="flex flex-1 flex-col gap-2 px-4 pt-2 pb-4">
          <p className="flex items-center gap-1 text-[11px] font-semibold tracking-[0.18em] text-primary uppercase">
            {gem.type}
            <span className="text-muted-foreground/50">·</span>
            <span className="flex items-center gap-0.5 font-medium tracking-normal text-muted-foreground normal-case">
              <MapPinIcon className="size-3" /> {gem.origin.split(",")[0]}
            </span>
          </p>
          <CardTitle className="text-base leading-snug transition-colors group-hover:text-primary">{gem.name}</CardTitle>
          <div className="flex flex-wrap gap-1.5">
            {[`${gem.carat} ct`, gem.cut, gem.colour].map((s) => (
              <span key={s} className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                {s}
              </span>
            ))}
          </div>
        </CardContent>

        {/* Price */}
        <CardFooter className="mt-auto items-center justify-between border-t bg-muted/30 px-4 py-3">
          <div className="flex flex-col">
            <span className="text-[11px] text-muted-foreground">{sold ? "Sold for" : "Price"}</span>
            <span className={cn("font-heading text-lg leading-tight font-semibold", sold && "text-muted-foreground line-through")}>
              {price(gem.priceUsd)}
            </span>
          </div>
          <span className="flex size-9 items-center justify-center rounded-full bg-background text-foreground ring-1 ring-foreground/10 transition duration-300 group-hover:rotate-45 group-hover:bg-slate-950 group-hover:text-amber-300 group-hover:ring-slate-950">
            <ArrowUpRightIcon className="size-4" />
          </span>
        </CardFooter>
      </Card>
    </a>
  );
}
