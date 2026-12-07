import { useNavigate, useParams } from "react-router-dom";
import { ExternalLink, Pencil, Trash2 } from "lucide-react";
import { adminPropertyApi } from "../../api/propertyApi";
import { useAsync } from "../../hooks/useAsync";
import { usePropertyActions } from "../../hooks/usePropertyActions";
import { PageHeader, Panel } from "../../components/admin/PageHeader";
import { FeaturedToggle, StatusSelect } from "../../components/admin/PropertyRowActions";
import { Gallery } from "../../components/property/Gallery";
import { PropertyFacts } from "../../components/property/PropertyFacts";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import { PageLoader } from "../../components/ui/Spinner";
import { ErrorState } from "../../components/ui/EmptyState";
import { formatDateTime, formatPrice } from "../../helpers/formatters";
import { PURPOSE_LABELS } from "../../helpers/propertyLabels";

export default function PropertyViewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: p, loading, error, reload, setData } = useAsync(() => adminPropertyApi.get(id), [id]);
  const actions = usePropertyActions((_, patch) => (patch === null ? navigate("/admin/imoveis") : setData((d) => ({ ...d, ...patch }))));

  if (loading) return <PageLoader />;
  if (error) return <ErrorState error={error} onRetry={reload} />;

  return (
    <>
      <PageHeader
        title={p.title}
        description={`${p.code} · ${p.category?.name} · ${PURPOSE_LABELS[p.purpose]}`}
        actions={
          <>
            <Button href={`/imoveis/${p.slug}`} target="_blank" rel="noopener noreferrer" variant="outline" size="sm"><ExternalLink size={15} /> Ver no site</Button>
            <Button to={`/admin/imoveis/${p._id}/editar`} size="sm"><Pencil size={15} /> Editar</Button>
            <Button variant="outline" size="sm" className="hover:!border-danger hover:!text-danger" onClick={() => actions.remove(p)}><Trash2 size={15} /> Excluir</Button>
          </>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-5">
          <Panel title={`Fotografias (${p.images.length})`} action={<Button to={`/admin/imoveis/${p._id}/editar#fotos`} variant="ghost" size="sm">Gerenciar</Button>}>
            <Gallery images={p.images} title={p.title} />
          </Panel>
          <Panel title="Descrição"><p className="whitespace-pre-line text-sm leading-relaxed text-ink-soft">{p.description}</p></Panel>
          <Panel title="Detalhes"><PropertyFacts property={p} /></Panel>
          {p.amenities.length > 0 && (
            <Panel title="Diferenciais">
              <div className="flex flex-wrap gap-2">{p.amenities.map((a) => <Badge key={a}>{a}</Badge>)}</div>
            </Panel>
          )}
        </div>

        <aside className="space-y-5">
          <Panel title="Situação">
            <p className="tabular text-2xl font-bold text-ink">{formatPrice(p.price, p.purpose)}</p>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between"><span className="text-muted">Status</span><StatusSelect value={p.status} disabled={actions.busyId === p._id} onChange={(s) => actions.changeStatus(p, s)} /></div>
              <div className="flex items-center justify-between"><span className="text-muted">Destaque</span><FeaturedToggle value={p.featured} disabled={actions.busyId === p._id} onChange={(f) => actions.toggleFeatured(p, f)} /></div>
            </div>
          </Panel>
          <Panel title="Localização">
            <p className="text-sm text-ink-soft">{p.address.fullAddress}</p>
            <p className="mt-2 text-xs text-muted">{p.address.showExactAddress ? "Endereço exato visível no site." : "No site aparecem apenas bairro e cidade."}</p>
          </Panel>
          <Panel title="Registro">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-3"><dt className="text-muted">Cadastrado</dt><dd className="text-ink">{formatDateTime(p.createdAt)}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted">Atualizado</dt><dd className="text-ink">{formatDateTime(p.updatedAt)}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted">URL</dt><dd className="truncate text-ink" title={p.slug}>/imoveis/{p.slug}</dd></div>
            </dl>
          </Panel>
        </aside>
      </div>
    </>
  );
}
