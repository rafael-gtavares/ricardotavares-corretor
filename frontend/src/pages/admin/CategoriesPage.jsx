import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { adminCategoryApi } from "../../api/categoryApi";
import { useAdminCategories } from "../../hooks/useAdminCategories";
import { useToast } from "../../context/FeedbackContext";
import { PageHeader } from "../../components/admin/PageHeader";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import { Modal } from "../../components/ui/Modal";
import { CheckboxField, SelectField, TextField } from "../../components/ui/FormFields";
import { ErrorState } from "../../components/ui/EmptyState";
import { PageLoader } from "../../components/ui/Spinner";
import { FIELD_PROFILE_OPTIONS, FIELD_PROFILES } from "../../helpers/categoryFields";

const EMPTY = { name: "", fieldProfile: "residencial", active: true, order: 0 };

// Categorias não são excluídas (preserva imóveis vinculados); desative-as.
export default function CategoriesPage() {
  const { categories, loading, error, reload } = useAdminCategories();
  const toast = useToast();
  const [editing, setEditing] = useState(null); // null | { _id?, ...form }
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState(null);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    const { _id, name, fieldProfile, active, order } = editing;
    const payload = { name: name.trim(), fieldProfile, active, order: Number(order) || 0 };
    try {
      if (_id) await adminCategoryApi.update(_id, payload);
      else await adminCategoryApi.create(payload);
      toast.success(_id ? "Categoria atualizada." : "Categoria criada.");
      setEditing(null);
      reload();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Categorias"
        description="O perfil define quais campos o formulário de imóvel exibe e valida."
        actions={<Button onClick={() => { setFormError(null); setEditing({ ...EMPTY, order: categories.length + 1 }); }}><Plus size={16} /> Nova categoria</Button>}
      />
      {loading ? <PageLoader /> : error ? <ErrorState error={error} onRetry={reload} /> : (
        <div className="overflow-x-auto rounded-lg border border-line bg-white">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="bg-surface-muted text-left text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Nome</th>
                <th className="px-4 py-3 font-medium">Perfil de campos</th>
                <th className="px-4 py-3 font-medium">Imóveis</th>
                <th className="px-4 py-3 font-medium">Situação</th>
                <th className="px-4 py-3"><span className="sr-only">Ações</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {categories.map((c) => (
                <tr key={c._id}>
                  <td className="px-4 py-3"><p className="font-medium text-ink">{c.name}</p><p className="text-xs text-muted">/{c.slug}</p></td>
                  <td className="px-4 py-3 text-ink-soft">{FIELD_PROFILES[c.fieldProfile]?.label}</td>
                  <td className="tabular px-4 py-3">{c.propertyCount}</td>
                  <td className="px-4 py-3"><Badge tone={c.active ? "success" : "neutral"}>{c.active ? "Ativa" : "Desativada"}</Badge></td>
                  <td className="px-4 py-3 text-right">
                    <button type="button" onClick={() => { setFormError(null); setEditing({ ...c }); }} className="rounded p-1.5 text-muted hover:bg-surface-muted hover:text-ink" aria-label={`Editar ${c.name}`}><Pencil size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?._id ? "Editar categoria" : "Nova categoria"}>
        {editing && (
          <form onSubmit={save} className="space-y-4">
            <TextField label="Nome" value={editing.name} onChange={(e) => setEditing((f) => ({ ...f, name: e.target.value }))} required maxLength={60} hint={editing._id ? "O endereço (slug) da categoria não muda ao renomear." : undefined} />
            <SelectField label="Perfil de campos" value={editing.fieldProfile} onChange={(e) => setEditing((f) => ({ ...f, fieldProfile: e.target.value }))} options={FIELD_PROFILE_OPTIONS} />
            <TextField label="Ordem de exibição" type="number" min={0} value={editing.order} onChange={(e) => setEditing((f) => ({ ...f, order: e.target.value }))} />
            <CheckboxField label="Ativa (aparece no site e no cadastro)" checked={editing.active} onChange={(e) => setEditing((f) => ({ ...f, active: e.target.checked }))} />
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
