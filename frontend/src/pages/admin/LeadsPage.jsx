import { Link } from "react-router-dom";
import { Inbox, Mail, Phone } from "lucide-react";
import { adminLeadApi } from "../../api/leadApi";
import { useUrlListQuery } from "../../hooks/useUrlListQuery";
import { useToast } from "../../context/FeedbackContext";
import { PageHeader } from "../../components/admin/PageHeader";
import { SelectField } from "../../components/ui/FormFields";
import { Pagination } from "../../components/ui/Pagination";
import { EmptyState, ErrorState } from "../../components/ui/EmptyState";
import { PageLoader } from "../../components/ui/Spinner";
import { WhatsAppIcon } from "../../components/ui/WhatsAppIcon";
import { formatDateTime } from "../../helpers/formatters";
import { buildWhatsAppLink } from "../../helpers/whatsapp";
import { LEAD_SOURCE_LABELS, LEAD_STATUS_LABELS } from "../../helpers/propertyLabels";

const KEYS = ["status"];
const STATUS_OPTIONS = Object.entries(LEAD_STATUS_LABELS).map(([value, label]) => ({ value, label }));

// Contatos recebidos pelos formulários do site (dados pessoais: acesso restrito).
export default function LeadsPage() {
  const { data, loading, error, reload, setData, params, update } = useUrlListQuery(adminLeadApi.list, KEYS);
  const toast = useToast();

  const changeStatus = async (lead, status) => {
    try {
      await adminLeadApi.setStatus(lead._id, status);
      setData((d) => ({ ...d, items: d.items.map((l) => (l._id === lead._id ? { ...l, status } : l)) }));
      toast.success("Status do contato atualizado.");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <PageHeader title="Contatos" description="Mensagens enviadas pelos formulários do site." />
      <div className="mb-4 max-w-xs">
        <SelectField aria-label="Filtrar por status" value={params.status || ""} onChange={(e) => update({ status: e.target.value })} placeholder="Todos os status" options={STATUS_OPTIONS} />
      </div>

      {error ? <ErrorState error={error} onRetry={reload} /> : loading && !data ? <PageLoader /> : !data.items.length ? (
        <EmptyState icon={Inbox} title="Nenhum contato por aqui" description="Os contatos enviados pelo site aparecerão nesta lista." />
      ) : (
        <>
          <ul className="space-y-3">
            {data.items.map((lead) => {
              const whatsapp = lead.phone ? buildWhatsAppLink(`55${lead.phone.replace(/\D/g, "").replace(/^55/, "")}`, `Olá, ${lead.name.split(" ")[0]}! Aqui é o Ricardo Tavares, sobre o seu contato.`) : null;
              return (
                <li key={lead._id} className="rounded-lg border border-line bg-white p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 space-y-1">
                      <p className="font-semibold text-ink">{lead.name}</p>
                      <p className="text-xs text-muted">
                        {formatDateTime(lead.createdAt)} · {LEAD_SOURCE_LABELS[lead.source]}
                        {lead.propertyCode && (
                          <>
                            {" · "}
                            {lead.property ? (
                              <Link to={`/admin/imoveis/${lead.property._id}`} className="font-medium text-brand hover:underline">{lead.propertyCode}</Link>
                            ) : (
                              <span title="Imóvel excluído">{lead.propertyCode}</span>
                            )}{" "}— {lead.propertyTitle}
                          </>
                        )}
                      </p>
                      <div className="flex flex-wrap gap-x-5 gap-y-1 pt-1 text-sm">
                        {lead.email && <a href={`mailto:${lead.email}`} className="flex items-center gap-1.5 text-ink-soft hover:text-brand"><Mail size={14} /> {lead.email}</a>}
                        {lead.phone && <a href={`tel:${lead.phone}`} className="flex items-center gap-1.5 text-ink-soft hover:text-brand"><Phone size={14} /> {lead.phone}</a>}
                        {whatsapp && <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-[#1f8f4e] hover:underline"><WhatsAppIcon size={14} /> Responder</a>}
                      </div>
                    </div>
                    <SelectField aria-label="Status do contato" className="w-full sm:w-44" value={lead.status} onChange={(e) => changeStatus(lead, e.target.value)} options={STATUS_OPTIONS} />
                  </div>
                  {lead.message && <p className="mt-3 whitespace-pre-line rounded bg-surface-muted p-3 text-sm text-ink-soft">{lead.message}</p>}
                </li>
              );
            })}
          </ul>
          <div className="mt-5"><Pagination page={data.meta.page} totalPages={data.meta.totalPages} onChange={(page) => update({ page })} /></div>
        </>
      )}
    </>
  );
}
