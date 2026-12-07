import { Eye, Pencil, Star, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { STATUS_OPTIONS } from "../../helpers/propertyLabels";

// Controles inline de uma linha: status, destaque, visualizar, editar e excluir.
export function StatusSelect({ value, onChange, disabled }) {
  return (
    <select
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Alterar status"
      className="h-8 rounded border border-line bg-white px-2 text-xs font-medium text-ink focus:border-brand focus:outline-none"
    >
      {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

export function FeaturedToggle({ value, onChange, disabled }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      disabled={disabled}
      aria-pressed={value}
      aria-label={value ? "Remover dos destaques" : "Marcar como destaque"}
      title={value ? "Em destaque" : "Marcar como destaque"}
      className={`rounded p-1.5 transition-colors ${value ? "text-sand" : "text-line hover:text-muted"}`}
    >
      <Star size={18} fill={value ? "currentColor" : "none"} />
    </button>
  );
}

export function RowLinks({ id, onDelete }) {
  const cls = "rounded p-1.5 text-muted hover:bg-surface-muted hover:text-ink";
  return (
    <div className="flex items-center justify-end gap-0.5">
      <Link to={`/admin/imoveis/${id}`} className={cls} aria-label="Visualizar" title="Visualizar"><Eye size={17} /></Link>
      <Link to={`/admin/imoveis/${id}/editar`} className={cls} aria-label="Editar" title="Editar"><Pencil size={17} /></Link>
      <button type="button" onClick={onDelete} className={`${cls} hover:!text-danger`} aria-label="Excluir" title="Excluir"><Trash2 size={17} /></button>
    </div>
  );
}
