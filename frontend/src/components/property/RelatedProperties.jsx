import { useAsync } from "../../hooks/useAsync";
import { propertyApi } from "../../api/propertyApi";
import { PropertyGrid } from "./PropertyGrid";

export function RelatedProperties({ slug }) {
  const { data, loading } = useAsync(() => propertyApi.related(slug), [slug]);
  if (!loading && !data?.length) return null;
  return (
    <section className="border-t border-line bg-surface-muted py-14" aria-labelledby="relacionados">
      <div className="container">
        <h2 id="relacionados" className="mb-6 text-2xl">Imóveis semelhantes</h2>
        <PropertyGrid properties={data || []} loading={loading} skeletonCount={4} columns={4} />
      </div>
    </section>
  );
}
