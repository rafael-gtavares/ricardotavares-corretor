import { useAsync } from "../../hooks/useAsync";
import { PropertyGrid } from "../property/PropertyGrid";
import { ErrorState } from "../ui/EmptyState";
import { SectionHeader } from "./SectionHeader";

// Seção de vitrine reutilizada para "Destaques" e "Recém-cadastrados".
export function PropertyShowcase({ loader, eyebrow, title, description, linkTo, muted = false }) {
  const { data, loading, error, reload } = useAsync(loader, []);
  if (!loading && !error && !data?.length) return null;

  return (
    <section className={`section ${muted ? "bg-surface-muted" : ""}`}>
      <div className="container">
        <SectionHeader eyebrow={eyebrow} title={title} description={description} linkTo={linkTo} />
        {error ? <ErrorState error={error} onRetry={reload} /> : <PropertyGrid properties={data || []} loading={loading} skeletonCount={4} columns={4} />}
      </div>
    </section>
  );
}
