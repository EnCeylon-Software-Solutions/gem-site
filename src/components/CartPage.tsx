import { Trash2Icon } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { GemVisual } from "@/components/GemVisual";
import { gemAlt } from "@/lib/gems";
import { removeFromCart, usePrice, useStore } from "@/lib/store";

export function CartPage() {
  const cart = useStore((s) => s.cart);
  const inventory = useStore((s) => s.inventory);
  const price = usePrice();
  const items = inventory.filter((g) => cart.includes(g.slug));
  const total = items.reduce((s, g) => s + g.priceUsd, 0);

  if (!items.length) {
    return (
      <div className="rounded-xl border border-dashed p-16 text-center">
        <p className="font-heading text-lg font-medium">Your cart is empty</p>
        <p className="mb-4 text-muted-foreground">Each gem is one of a kind. Add one before someone else does.</p>
        <a href="/shop" className={cn(buttonVariants())}>Browse gems</a>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
      <div className="flex flex-col divide-y rounded-xl border">
        {items.map((g) => (
          <div key={g.slug} className="flex items-center gap-4 p-4">
            <GemVisual tone={g.tone} cut={g.cut} label={gemAlt(g)} className="size-24 shrink-0 rounded-lg" />
            <div className="flex-1">
              <a href={`/gems/${g.slug}`} className="font-heading font-medium hover:underline">{g.name}</a>
              <p className="text-sm text-muted-foreground">
                {g.carat} ct · {g.cut} · {g.treatment} · {g.certificate.lab} {g.certificate.number}
              </p>
            </div>
            <span className="font-medium">{price(g.priceUsd)}</span>
            <Button variant="ghost" size="icon" aria-label={`Remove ${g.name}`} onClick={() => removeFromCart(g.slug)}>
              <Trash2Icon />
            </Button>
          </div>
        ))}
      </div>
      <Card className="h-fit">
        <CardHeader>
          <CardTitle>Order summary</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{price(total)}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Insured shipping</span><span>Free</span></div>
          <Separator className="my-2" />
          <div className="flex justify-between font-heading text-lg font-semibold"><span>Total</span><span>{price(total)}</span></div>
        </CardContent>
        <CardFooter className="flex-col gap-2 border-t pt-4 pb-4">
          <a href="/checkout" className={cn(buttonVariants({ size: "lg", className: "h-11 w-full" }))}>Checkout</a>
          <p className="text-center text-xs text-muted-foreground">Guest checkout available. No account needed.</p>
        </CardFooter>
      </Card>
    </div>
  );
}
