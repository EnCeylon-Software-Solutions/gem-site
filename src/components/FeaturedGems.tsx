import { GemCard } from "@/components/GemCard";
import { useStore } from "@/lib/store";

export function FeaturedGems({ limit = 4 }: { limit?: number }) {
  const inventory = useStore((s) => s.inventory);
  const featured = inventory.filter((g) => g.status !== "sold").slice(0, limit);
  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
      {featured.map((g) => (
        <GemCard key={g.slug} gem={g} />
      ))}
    </div>
  );
}
