import { GemCard } from "@/components/GemCard";
import { useStore } from "@/lib/store";

/** Unsold gems as cards. Optionally prefer one gem type (others fill the remaining slots). */
export function FeaturedGems({ limit = 4, type }: { limit?: number; type?: string }) {
  const inventory = useStore((s) => s.inventory);
  const unsold = inventory.filter((g) => g.status !== "sold");
  const featured = (type ? [...unsold.filter((g) => g.type === type), ...unsold.filter((g) => g.type !== type)] : unsold).slice(0, limit);
  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
      {featured.map((g) => (
        <GemCard key={g.slug} gem={g} />
      ))}
    </div>
  );
}
