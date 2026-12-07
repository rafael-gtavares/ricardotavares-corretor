import { useEffect, useState } from "react";
import { SearchX, SlidersHorizontal } from "lucide-react";
import { useSearchFilters } from "../../hooks/useSearchFilters";
import { useAsync } from "../../hooks/useAsync";
import { usePageMeta } from "../../hooks/usePageMeta";
import { propertyApi } from "../../api/propertyApi";
import { FilterPanel } from "../../components/search/FilterPanel";
import { ActiveFilters } from "../../components/search/ActiveFilters";
import { SearchBox } from "../../components/search/SearchBox";
import { PropertyGrid } from "../../components/property/PropertyGrid";
import { Pagination } from "../../components/ui/Pagination";
import { EmptyState, ErrorState } from "../../components/ui/EmptyState";
import { Modal } from "../../components/ui/Modal";
import { Button } from "../../components/ui/Button";
import { SelectField } from "../../components/ui/FormFields";
import { SORT_OPTIONS } from "../../helpers/propertyLabels";
import { countActiveFilters } from "../../helpers/searchFilters";
import { plural } from "../../helpers/formatters";

const TITLES = { venda: "Imóveis à venda", aluguel: "Imóveis para alugar" };

export default function PropertyListPage() {
  const { filters, update, reset } = useSearchFilters();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const key = JSON.stringify(filters);
  const { data, loading, error, reload } = useAsync((signal) => propertyApi.search({ limit: 12, ...filters }, signal), [key]);

  const title = TITLES[filters.purpose] || "Imóveis";
  usePageMeta({ title, description: `${title} em Niterói, Rio de Janeiro e região. Filtre por tipo, bairro, preço e características.` });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [filters.page]);

  const total = data?.meta.total ?? 0;
  const activeCount = countActiveFilters(filters);

  return (
    <div className="container py-8 sm:py-10">
      <header className="mb-6">
        <h1 className="text-3xl">{title}</h1>
        <p className="mt-1 text-sm text-muted" aria-live="polite">
          {loading ? "Buscando imóveis..." : plural(total, "imóvel encontrado", "imóveis encontrados")}
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="hidden lg:block" aria-label="Filtros">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pr-2">
            <FilterPanel filters={filters} onChange={update} onReset={reset} />
          </div>
        </aside>

        <div className="min-w-0 space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <SearchBox value={filters.q || ""} onSearch={(q) => update({ q })} className="flex-1" />
            <div className="flex gap-3">
              <Button variant="outline" className="lg:hidden" onClick={() => setFiltersOpen(true)}>
                <SlidersHorizontal size={16} /> Filtros{activeCount ? ` (${activeCount})` : ""}
              </Button>
              <SelectField
                aria-label="Ordenar por"
                className="min-w-[180px] flex-1"
                value={filters.sort || "recent"}
                onChange={(e) => update({ sort: e.target.value })}
                options={SORT_OPTIONS}
              />
            </div>
          </div>

          <ActiveFilters filters={filters} onChange={update} />

          {error ? (
            <ErrorState error={error} onRetry={reload} />
          ) : !loading && total === 0 ? (
            <EmptyState
              icon={SearchX}
              title="Nenhum imóvel encontrado"
              description="Tente remover alguns filtros ou ampliar a faixa de preço."
              action={<Button variant="outline" onClick={reset}>Limpar filtros</Button>}
            />
          ) : (
            <PropertyGrid properties={data?.items || []} loading={loading} />
          )}

          {data && (
            <div className="pt-4">
              <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onChange={(page) => update({ page })} />
            </div>
          )}
        </div>
      </div>

      <Modal open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Filtros">
        <FilterPanel filters={filters} onChange={update} onReset={reset} />
        <Button className="mt-6 w-full" onClick={() => setFiltersOpen(false)}>
          Ver {plural(total, "imóvel", "imóveis")}
        </Button>
      </Modal>
    </div>
  );
}
