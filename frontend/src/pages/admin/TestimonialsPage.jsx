import { useState } from "react";
import { MessageSquareQuote, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { adminTestimonialApi } from "../../api/testimonialApi";
import { useAsync } from "../../hooks/useAsync";
import { useConfirm, useToast } from "../../context/FeedbackContext";
import { PageHeader } from "../../components/admin/PageHeader";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import { Modal } from "../../components/ui/Modal";
import { CheckboxField, SelectField, TextareaField, TextField } from "../../components/ui/FormFields";
import { EmptyState, ErrorState } from "../../components/ui/EmptyState";
import { PageLoader } from "../../components/ui/Spinner";

const EMPTY = { author: "", text: "", rating: 5, published: true, order: 0 };

// Publique apenas depoimentos reais, com autorização do cliente.
export default function TestimonialsPage() {
  const { data, loading, error, reload } = useAsync(adminTestimonialApi.list, []);
  const toast = useToast();
  const confirm = useConfirm();
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState(null);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    const { _id, author, text, rating, published, order } = editing;
    const payload = { author: author.trim(), text: text.trim(), rating: Number(rating), published, order: Number(order) || 0 };
    try {
      if (_id) await adminTestimonialApi.update(_id, payload);
      else await adminTestimonialApi.create(payload);
      toast.success("Depoimento salvo.");
      setEditing(null);
      reload();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (t) => {
    if (!(await confirm({ title: "Excluir depoimento", message: `Excluir o depoimento de ${t.author}?`, confirmLabel: "Excluir", tone: "danger" }))) return;
    try {
      await adminTestimonialApi.remove(t._id);
      toast.success("Depoimento excluído.");
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <PageHeader
        title="Depoimentos"
        description="A seção de depoimentos só aparece no site quando há depoimentos publicados."
        actions={<Button onClick={() => { setFormError(null); setEditing({ ...EMPTY }); }}><Plus size={16} /> Novo depoimento</Button>}
      />
      {loading ? <PageLoader /> : error ? <ErrorState error={error} onRetry={reload} /> : !data.length ? (
        <EmptyState icon={MessageSquareQuote} title="Nenhum depoimento cadastrado" description="Cadastre depoimentos reais de clientes, com autorização deles." />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {data.map((t) => (
            <li key={t._id} className="flex flex-col rounded-lg border border-line bg-white p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-ink">{t.author}</p>
                <div className="flex items-center gap-1">
                  {t.isDemo && <Badge tone="warning">Exemplo</Badge>}
                  <Badge tone={t.published ? "success" : "neutral"}>{t.published ? "Publicado" : "Oculto"}</Badge>
                </div>
              </div>
              <div className="mt-1 flex gap-0.5 text-sand" aria-label={`${t.rating} estrelas`}>
                {Array.from({ length: t.rating }, (_, i) => <Star key={i} size={13} fill="currentColor" strokeWidth={0} />)}
              </div>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-soft">“{t.text}”</p>
              <div className="mt-4 flex justify-end gap-1">
                <button type="button" onClick={() => { setFormError(null); setEditing({ ...t }); }} className="rounded p-1.5 text-muted hover:bg-surface-muted hover:text-ink" aria-label="Editar"><Pencil size={16} /></button>
                <button type="button" onClick={() => remove(t)} className="rounded p-1.5 text-muted hover:bg-surface-muted hover:text-danger" aria-label="Excluir"><Trash2 size={16} /></button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?._id ? "Editar depoimento" : "Novo depoimento"}>
        {editing && (
          <form onSubmit={save} className="space-y-4">
            <TextField label="Nome do cliente" value={editing.author} onChange={(e) => setEditing((f) => ({ ...f, author: e.target.value }))} required maxLength={80} />
            <TextareaField label="Depoimento" value={editing.text} onChange={(e) => setEditing((f) => ({ ...f, text: e.target.value }))} required maxLength={600} rows={5} />
            <div className="grid grid-cols-2 gap-4">
              <SelectField label="Avaliação" value={editing.rating} onChange={(e) => setEditing((f) => ({ ...f, rating: e.target.value }))} options={[5, 4, 3, 2, 1].map((n) => ({ value: n, label: `${n} estrela${n > 1 ? "s" : ""}` }))} />
              <TextField label="Ordem" type="number" min={0} value={editing.order} onChange={(e) => setEditing((f) => ({ ...f, order: e.target.value }))} />
            </div>
            <CheckboxField label="Publicado no site" checked={editing.published} onChange={(e) => setEditing((f) => ({ ...f, published: e.target.checked }))} />
            {formError && <p className="text-sm text-danger" role="alert">{formError}</p>}
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setEditing(null)}>Cancelar</Button>
              <Button type="submit" loading={saving}>Salvar</Button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
