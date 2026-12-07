import { PropertyCard, PropertyCardSkeleton } from "./PropertyCard";

export function PropertyGrid({ properties = [], loading = false, skeletonCount = 6, columns = 3 }) {
  const cols = columns === 4 ? "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "sm:grid-cols-2 lg:grid-cols-3";
  return (
    <div className={`grid gap-5 ${cols}`} aria-busy={loading}>
      {loading
        ? Array.from({ length: skeletonCount }, (_, i) => <PropertyCardSkeleton key={i} />)
        : properties.map((p, i) => <PropertyCard key={p._id} property={p} eager={i < 3} />)}
    </div>
  );
}
