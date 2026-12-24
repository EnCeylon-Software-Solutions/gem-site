import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardTitle } from "@/components/ui/card";
import { GemVisual } from "@/components/GemVisual";
import { gemAlt, type Gem } from "@/lib/gems";
import { usePrice } from "@/lib/store";

export function StatusBadge({ status }: { status: Gem["status"] }) {
  if (status === "available") return <Badge variant="secondary">Available</Badge>;
  if (status === "reserved") return <Badge variant="outline">Reserved</Badge>;
  return <Badge variant="destructive">Sold</Badge>;
}

export function GemCard({ gem }: { gem: Gem }) {
  const price = usePrice();
  return (
    <a href={`/gems/${gem.slug}`} className="group rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
      <Card className="h-full pt-0 transition duration-300 group-hover:-translate-y-1 group-hover:shadow-xl group-hover:ring-primary/30">
        <div className="relative">
          <GemVisual tone={gem.tone} cut={gem.cut} label={gemAlt(gem)} className="transition-transform duration-500 group-hover:scale-105" />
          <div className="absolute top-3 left-3 flex gap-1.5">
            <Badge>{gem.certificate.lab}</Badge>
            {gem.treatment === "Unheated" && <Badge variant="outline" className="bg-background/80">Unheated</Badge>}
          </div>
        </div>
        <CardContent className="flex flex-col gap-1">
          <CardTitle>{gem.name}</CardTitle>
          <CardDescription>
            {gem.carat} ct · {gem.cut} · {gem.origin.split(",")[0]}
          </CardDescription>
        </CardContent>
        <CardFooter className="justify-between border-t py-3">
          <span className="font-heading text-base font-semibold">{price(gem.priceUsd)}</span>
          <StatusBadge status={gem.status} />
        </CardFooter>
      </Card>
    </a>
  );
}
