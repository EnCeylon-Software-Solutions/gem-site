import { cn } from "@/lib/utils";

const shapes: Record<string, string> = {
  Round: "size-1/2 rounded-full",
  Cabochon: "size-1/2 rounded-full",
  Oval: "h-3/5 w-2/5 rounded-full",
  Cushion: "size-1/2 rounded-[32%]",
  Emerald: "h-3/5 w-2/5 rounded-lg",
  Pear: "size-1/2 rotate-45 rounded-full rounded-tl-none",
  Rough: "size-3/5 rotate-12 rounded-[35%_65%_55%_45%/45%_35%_65%_55%]",
};

/**
 * Renders the gem's product photograph when available, falling back to a Tailwind gradient placeholder.
 */
export function GemVisual({
  image,
  tone,
  cut,
  label,
  className,
  imgClassName,
}: {
  image?: string;
  tone: string;
  cut: string;
  label: string;
  className?: string;
  imgClassName?: string;
}) {
  if (image) {
    return (
      <div className={cn("relative aspect-square overflow-hidden bg-muted/40", className)}>
        <img src={image} alt={label} loading="lazy" className={cn("size-full object-cover", imgClassName)} />
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        "relative flex aspect-square items-center justify-center overflow-hidden bg-radial from-muted via-background to-muted",
        className,
      )}
    >
      <div className={cn("absolute size-3/5 rounded-full bg-linear-to-br opacity-35 blur-2xl", tone)} />
      <div className={cn("relative bg-linear-to-br shadow-2xl ring-1 ring-white/60", tone, shapes[cut] ?? shapes.Cushion)}>
        <div className="absolute inset-[18%] rounded-[inherit] bg-linear-to-tr from-transparent via-white/35 to-transparent" />
        <div className="absolute top-[14%] left-[22%] size-[14%] rounded-full bg-white/70 blur-[2px]" />
      </div>
    </div>
  );
}
