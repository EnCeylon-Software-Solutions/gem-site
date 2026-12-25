import { GemIcon, MenuIcon, ShoppingBagIcon, UserIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { GemSearch } from "@/components/GemSearch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { CURRENCIES, CURRENCY_INFO, setState, useStore, type Currency } from "@/lib/store";

/** Ghost controls on the header. */
const onLight = "text-foreground/75 hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground";

const links = [
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "About" },
  { href: "/blog", label: "Journal" },
  { href: "/contact", label: "Contact" },
];

export function CurrencySelect() {
  const currency = useStore((s) => s.currency);
  return (
    <Select value={currency} onValueChange={(v) => setState({ currency: v as Currency })}>
      <SelectTrigger size="sm" aria-label="Currency" className="bg-background hover:bg-muted">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {CURRENCIES.map((c) => (
          <SelectItem key={c} value={c}>
            {c} {CURRENCY_INFO[c].symbol}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Cart icon with item count. Opens the separate /cart page. */
function CartLink({ current }: { current: string }) {
  const cart = useStore((s) => s.cart);
  return (
    <a
      href="/cart"
      aria-label={`Cart, ${cart.length} item${cart.length === 1 ? "" : "s"}`}
      aria-current={current.startsWith("/cart") ? "page" : undefined}
      className={cn(buttonVariants({ variant: "ghost", size: "icon" }), onLight, "relative aria-[current=page]:bg-muted aria-[current=page]:text-foreground")}
    >
      <ShoppingBagIcon />
      {cart.length > 0 && <Badge className="absolute -top-1 -right-1 h-4 min-w-4 bg-primary px-1 text-[10px] text-primary-foreground">{cart.length}</Badge>}
    </a>
  );
}

export function SiteHeader({ current }: { current: string }) {
  const isActive = (href: string) => (href === "/" ? current === "/" : current.startsWith(href));
  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 text-foreground backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:gap-3 sm:px-6 lg:h-18">
        <Sheet>
          <SheetTrigger render={<Button variant="ghost" size="icon" className={cn("md:hidden", onLight)} aria-label="Open menu" />}>
            <MenuIcon />
          </SheetTrigger>
          <SheetContent side="left">
            <SheetHeader>
              <SheetTitle className="flex items-center gap-2">
                <GemIcon className="size-5 text-primary" /> Nuwan Gems
              </SheetTitle>
            </SheetHeader>
            <div className="flex items-center justify-between gap-3 px-4 sm:hidden">
              <span className="text-sm text-muted-foreground">Currency</span>
              <CurrencySelect />
            </div>
            <nav className="flex flex-col gap-1 px-2">
              {[{ href: "/", label: "Home" }, ...links, { href: "/cart", label: "Cart" }, { href: "/account", label: "My account" }].map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  className={cn(buttonVariants({ variant: "ghost", size: "lg", className: "justify-start aria-[current=page]:bg-muted aria-[current=page]:font-semibold" }))}
                >
                  {l.label}
                </a>
              ))}
            </nav>
          </SheetContent>
        </Sheet>

        <a href="/" className="flex min-w-0 items-center gap-2.5 whitespace-nowrap">
          <span className="flex size-9 items-center justify-center rounded-lg bg-linear-to-br from-[#4F72F0] to-primary text-amber-300 shadow-md shadow-primary/25">
            <GemIcon className="size-5" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-heading text-lg font-semibold tracking-tight">Nuwan Gems</span>
            <span className="mt-1 hidden text-[10px] font-medium tracking-[0.25em] text-muted-foreground uppercase sm:block">Certified Madagascar gems</span>
          </span>
        </a>

        <nav className="ml-8 hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? "page" : undefined}
              className={cn(
                buttonVariants({ variant: "ghost", size: "lg", className: "relative px-3" }),
                onLight,
                "after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:scale-x-0 after:rounded-full after:bg-linear-to-r after:from-amber-400 after:to-amber-500 after:transition-transform hover:after:scale-x-100 aria-[current=page]:text-foreground aria-[current=page]:after:scale-x-100",
              )}
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-1.5">
          <GemSearch className="sm:mr-1" />
          <span className="hidden sm:contents">
            <CurrencySelect />
          </span>
          <a href="/account" aria-label="My account" className={cn(buttonVariants({ variant: "ghost", size: "icon" }), onLight, "hidden sm:inline-flex")}>
            <UserIcon />
          </a>
          <CartLink current={current} />
          <a
            href="/shop"
            className={cn(buttonVariants({ size: "lg", className: "ml-2 hidden px-4 lg:inline-flex" }))}
          >
            Shop gems
          </a>
        </div>
      </div>
    </header>
  );
}
