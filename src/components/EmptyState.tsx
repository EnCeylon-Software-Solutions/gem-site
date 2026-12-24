import type { ComponentType, ReactNode } from "react";
import { SparklesIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Shared empty view: a glowing gem-style illustration with an icon, a title, a short message and actions.
 * `tone` is a Tailwind gradient (e.g. a gem's tone) used for the glow behind the icon.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  children,
  tone = "from-sky-300 via-blue-600 to-indigo-950",
  size = "default",
  className,
}: {
  icon: ComponentType<{ className?: string }>;
  title: string;
  description: ReactNode;
  children?: ReactNode;
  tone?: string;
  size?: "default" | "sm";
  className?: string;
}) {
  const sm = size === "sm";
  return (
    <div
      className={cn(
        "relative isolate flex flex-col items-center overflow-hidden rounded-3xl bg-linear-to-b from-muted/70 to-background text-center ring-1 ring-foreground/5",
        sm ? "gap-3 px-6 py-10" : "gap-4 px-6 py-16 sm:py-20",
        className,
      )}
    >
      {/* Background glow + dotted texture */}
      <div className={cn("absolute top-0 left-1/2 -z-10 -translate-x-1/2 -translate-y-1/3 rounded-full bg-linear-to-br opacity-25 blur-3xl", tone, sm ? "size-56" : "size-80")} />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_1px_1px,var(--color-foreground)_1px,transparent_0)] bg-size-[22px_22px] opacity-[0.04]" />

      {/* Illustration */}
      <div className={cn("relative mb-2 flex items-center justify-center", sm ? "size-24" : "size-32")}>
        <div className="absolute inset-0 animate-spin rounded-full border border-dashed border-foreground/15 [animation-duration:24s]" />
        <div className="absolute inset-3 rounded-full bg-background shadow-inner ring-1 ring-foreground/5" />
        <div className={cn("absolute inset-6 rounded-full bg-linear-to-br opacity-30 blur-xl", tone)} />
        <span className={cn("relative flex items-center justify-center rounded-2xl bg-slate-950 text-amber-300 shadow-xl shadow-slate-950/20", sm ? "size-12" : "size-16")}>
          <Icon className={sm ? "size-6" : "size-7"} />
        </span>
        <SparklesIcon className="absolute top-1 right-2 size-4 animate-pulse text-amber-400" />
        <span className="absolute bottom-3 left-1 size-2 animate-pulse rounded-full bg-primary/60 [animation-delay:600ms]" />
      </div>

      <h2 className={cn("font-heading font-semibold tracking-tight text-balance", sm ? "text-lg" : "text-2xl")}>{title}</h2>
      <p className={cn("max-w-md text-muted-foreground", sm && "text-sm")}>{description}</p>
      {children && <div className="mt-2 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  );
}
