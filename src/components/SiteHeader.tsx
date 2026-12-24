import { GemIcon, MenuIcon, ShoppingBagIcon, UserIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { setState, useStore, type Currency } from "@/lib/store";

/** Ghost controls on the dark header. */
const onDark = "text-slate-300 hover:bg-white/10 hover:text-white aria-expanded:bg-white/10 aria-expanded:text-white";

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
      <SelectTrigger size="sm" aria-label="Currency" className="border-white/15 bg-white/5 text-white hover:bg-white/10 dark:bg-white/5 [&_svg]:text-slate-400!">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="USD">USD $</SelectItem>
        <SelectItem value="LKR">LKR Rs</SelectItem>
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
      className={cn(buttonVariants({ variant: "ghost", size: "icon" }), onDark, "relative aria-[current=page]:bg-white/10 aria-[current=page]:text-white")}
    >
      <ShoppingBagIcon />
      {cart.length > 0 && <Badge className="absolute -top-1 -right-1 h-4 min-w-4 bg-amber-300 px-1 text-[10px] text-slate-950">{cart.length}</Badge>}
    </a>
  );
}

export function SiteHeader({ current }: { current: string }) {
  const isActive = (href: string) => (href === "/" ? current === "/" : current.startsWith(href));
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/95 text-white shadow-lg shadow-slate-950/20 backdrop-blur-xl">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-amber-300/40 to-transparent" />
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:h-18">
        <Sheet>
          <SheetTrigger render={<Button variant="ghost" size="icon" className={cn("md:hidden", onDark)} aria-label="Open menu" />}>
            <MenuIcon />
          </SheetTrigger>
          <SheetContent side="left">
            <SheetHeader>
              <SheetTitle className="flex items-center gap-2">
                <GemIcon className="size-5 text-primary" /> Nuwan Gems
              </SheetTitle>
            </SheetHeader>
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

        <a href="/" className="group flex items-center gap-2.5 whitespace-nowrap">
          <span className="flex size-9 items-center justify-center rounded-xl bg-linear-to-br from-amber-200 via-amber-300 to-amber-500 text-slate-950 shadow-lg shadow-amber-500/20 transition-transform group-hover:rotate-12">
            <GemIcon className="size-5" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-heading text-lg font-semibold tracking-tight">Nuwan Gems</span>
            <span className="mt-1 hidden text-[10px] font-medium tracking-[0.25em] text-amber-300/90 uppercase sm:block">Certified Ceylon gems</span>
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
                onDark,
                "after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:scale-x-0 after:rounded-full after:bg-amber-300 after:transition-transform hover:after:scale-x-100 aria-[current=page]:text-white aria-[current=page]:after:scale-x-100",
              )}
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <CurrencySelect />
          <a href="/account" aria-label="My account" className={cn(buttonVariants({ variant: "ghost", size: "icon" }), onDark)}>
            <UserIcon />
          </a>
          <CartLink current={current} />
          <a
            href="/shop"
            className={cn(buttonVariants({ size: "lg", className: "ml-2 hidden bg-amber-300 px-4 text-slate-950 hover:bg-amber-200 lg:inline-flex" }))}
          >
            Shop gems
          </a>
        </div>
      </div>
    </header>
  );
}
