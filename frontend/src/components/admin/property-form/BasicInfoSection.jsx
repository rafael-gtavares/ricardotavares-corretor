import { FormSection } from "./FormSection";
import { CheckboxField, SelectField, TextareaField, TextField } from "../../ui/FormFields";
import { PURPOSE_LABELS, STATUS_OPTIONS } from "../../../helpers/propertyLabels";

export function BasicInfoSection({ form, errors, set, categories }) {
  const categoryOptions = categories
    .filter((c) => c.active || c._id === form.category)
    .map((c) => ({ value: c._id, label: c.active ? c.name : `${c.name} (desativada)` }));

  return (
    <FormSection title="Informações principais">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField className="sm:col-span-2" label="Título do anúncio" value={form.title} onChange={(e) => set("title")(e.target.value)} error={errors.title} maxLength={140} required />
        <SelectField label="Categoria" value={form.category} onChange={(e) => set("category")(e.target.value)} error={errors.category} placeholder="Selecione" options={categoryOptions} required />
        <SelectField label="Finalidade" value={form.purpose} onChange={(e) => set("purpose")(e.target.value)} error={errors.purpose} options={Object.entries(PURPOSE_LABELS).map(([value, label]) => ({ value, label }))} required />
        <TextField
          label={form.purpose === "aluguel" ? "Valor do aluguel (mensal)" : "Preço de venda"}
          inputMode="decimal"
          suffix="R$"
          value={form.price}
          onChange={(e) => set("price")(e.target.value)}
          error={errors.price}
          placeholder="Ex.: 850.000"
          required
        />
        <SelectField label="Status" value={form.status} onChange={(e) => set("status")(e.target.value)} error={errors.status} options={STATUS_OPTIONS} />
        <TextareaField className="sm:col-span-2" label="Descrição completa" rows={7} value={form.description} onChange={(e) => set("description")(e.target.value)} error={errors.description} maxLength={8000} required />
        <CheckboxField className="sm:col-span-2" label="Exibir na seção de imóveis em destaque" checked={form.featured} onChange={(e) => set("featured")(e.target.checked)} />
      </div>
    </FormSection>
  );
}
