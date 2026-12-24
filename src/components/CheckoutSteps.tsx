import { CheckIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const steps = [
  { label: "Cart", href: "/cart" },
  { label: "Details", href: "/checkout" },
  { label: "Payment", href: "/payment" },
];

/**
 * Checkout progress. `current` is the active step (0 Cart, 1 Details, 2 Payment);
 * pass 3 once the order is placed to show every step as complete.
 * While an order is in progress, completed steps link back to their page.
 */
export function CheckoutSteps({ current, compact = false }: { current: number; compact?: boolean }) {
  const placed = current >= steps.length;
  return (
    <nav aria-label="Checkout progress">
      <ol className="flex flex-wrap items-center gap-y-2 text-sm">
        {steps.map((s, i) => {
          const done = i < current;
          const active = i === current;
          const content = (
            <>
              <span
                className={cn(
                  "flex size-7 items-center justify-center rounded-full text-xs font-semibold transition-all duration-300",
                  done && "bg-primary text-primary-foreground",
                  active && "bg-slate-950 text-amber-300 ring-4 ring-amber-300/25",
                  !done && !active && "bg-muted text-muted-foreground",
                )}
              >
                {done ? <CheckIcon className="size-4" /> : i + 1}
              </span>
              <span className={cn(active ? "font-semibold" : done ? "font-medium" : "text-muted-foreground")}>{s.label}</span>
            </>
          );
          return (
            <li key={s.label} className="flex items-center">
              {done && !placed ? (
                <a href={s.href} className="flex cursor-pointer items-center gap-2 rounded-full py-0.5 pr-2.5 transition-colors hover:bg-muted">
                  {content}
                </a>
              ) : (
                <span aria-current={active ? "step" : undefined} className="flex items-center gap-2 py-0.5 pr-2.5">
                  {content}
                </span>
              )}
              {i < steps.length - 1 && (
                <span className={cn("mr-2 h-0.5 rounded-full transition-colors duration-300", compact ? "w-4" : "w-6 sm:w-12", i < current ? "bg-primary" : "bg-border")} />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
