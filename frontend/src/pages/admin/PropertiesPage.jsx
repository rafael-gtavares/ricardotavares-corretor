import { Home, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { adminPropertyApi } from "../../api/propertyApi";
import { useUrlListQuery } from "../../hooks/useUrlListQuery";
import { usePropertyActions } from "../../hooks/usePropertyActions";
import { useAdminCategories } from "../../hooks/useAdminCategories";
import { PageHeader } from "../../components/admin/PageHeader";
import { FeaturedToggle, RowLinks, StatusSelect } from "../../components/admin/PropertyRowActions";
import { PropertyImage } from "../../components/property/PropertyImage";
import { SearchBox } from "../../components/search/SearchBox";
import { Button } from "../../components/ui/Button";
import { SelectField } from "../../components/ui/FormFields";
import { Pagination } from "../../components/ui/Pagination";
import { EmptyState, ErrorState } from "../../components/ui/EmptyState";
import { PageLoader } from "../../components/ui/Spinner";
import { formatDate, formatPrice } from "../../helpers/formatters";
import { PURPOSE_LABELS, STATUS_OPTIONS } from "../../helpers/propertyLabels";

const KEYS = ["q", "status", "purpose", "category", "featured", "sort"];

export default function PropertiesPage() {
  const { data, loading, error, reload, setData, params, update } = useUrlListQuery(adminPropertyApi.list, KEYS);
  const { categories } = useAdminCategories();
  const actions = usePropertyActions((id, patch) =>
    patch === null ? reload() : setData((d) => ({ ...d, items: d.items.map((p) => (p._id === id ? { ...p, ...patch } : p)) }))
  );

  return (
    <>
      <PageHeader
        title="Imóveis"
        description={data ? `${data.meta.total} imóvel(is) encontrado(s)` : undefined}
        actions={<Button to="/admin/imoveis/novo"><Plus size={16} /> Cadastrar imóvel</Button>}
      />

      <div className="mb-4 grid gap-3 rounded-lg border border-line bg-white p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
        <SearchBox value={params.q || ""} onSearch={(q) => update({ q })} />
        <SelectField aria-label="Status" value={params.status || ""} onChange={(e) => update({ status: e.target.value })} placeholder="Todos os status" options={STATUS_OPTIONS} />
        <SelectField aria-label="Finalidade" value={params.purpose || ""} onChange={(e) => update({ purpose: e.target.value })} placeholder="Venda e aluguel" options={Object.entries(PURPOSE_LABELS).map(([value, label]) => ({ value, label }))} />
        <SelectField aria-label="Categoria" value={params.category || ""} onChange={(e) => update({ category: e.target.value })} placeholder="Todas as categorias" options={categories.map((c) => ({ value: c._id, label: c.name }))} />
        <SelectField
          aria-label="Ordenação"
          value={params.sort || "recent"}
          onChange={(e) => update({ sort: e.target.value })}
          options={[
            { value: "recent", label: "Mais recentes" },
            { value: "updated", label: "Atualizados" },
            { value: "price_desc", label: "Maior preço" },
            { value: "price_asc", label: "Menor preço" },
          ]}
        />
      </div>
      {params.featured && (
        <p className="mb-3 text-sm text-muted">
          Mostrando apenas destaques. <button type="button" onClick={() => update({ featured: "" })} className="font-semibold text-brand">Remover filtro</button>
        </p>
      )}

      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : loading && !data ? (
        <PageLoader />
      ) : !data.items.length ? (
        <EmptyState icon={Home} title="Nenhum imóvel encontrado" description="Ajuste os filtros ou cadastre um novo imóvel." action={<Button to="/admin/imoveis/novo">Cadastrar imóvel</Button>} />
      ) : (
        <div className={`overflow-hidden rounded-lg border border-line bg-white ${loading ? "opacity-60" : ""}`}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-sm">
              <thead className="bg-surface-muted text-left text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Imóvel</th>
                  <th className="px-4 py-3 font-medium">Preço</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-center font-medium">Destaque</th>
                  <th className="px-4 py-3 font-medium">Cadastro</th>
                  <th className="px-4 py-3"><span className="sr-only">Ações</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.items.map((p) => (
                  <tr key={p._id} className="hover:bg-surface-muted/60">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <PropertyImage src={p.cover?.thumbUrl} alt="" className="h-12 w-16 shrink-0 rounded" />
                        <div className="min-w-0">
                          <Link to={`/admin/imoveis/${p._id}`} className="block max-w-xs truncate font-medium text-ink hover:text-brand">{p.title}</Link>
                          <p className="text-xs text-muted">
                            {p.code} · {p.category?.name} · {PURPOSE_LABELS[p.purpose]} · {p.address?.neighborhood}
                            {p.imageCount === 0 && <span className="ml-1 text-warning">· sem fotos</span>}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="tabular whitespace-nowrap px-4 py-3 font-semibold text-ink">{formatPrice(p.price, p.purpose)}</td>
                    <td className="px-4 py-3"><StatusSelect value={p.status} disabled={actions.busyId === p._id} onChange={(s) => actions.changeStatus(p, s)} /></td>
                    <td className="px-4 py-3 text-center"><FeaturedToggle value={p.featured} disabled={actions.busyId === p._id} onChange={(f) => actions.toggleFeatured(p, f)} /></td>
                    <td className="whitespace-nowrap px-4 py-3 text-muted">{formatDate(p.createdAt)}</td>
                    <td className="px-4 py-3"><RowLinks id={p._id} onDelete={() => actions.remove(p)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-line p-3">
            <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onChange={(page) => update({ page })} />
          </div>
        </div>
      )}
    </>
  );
}
