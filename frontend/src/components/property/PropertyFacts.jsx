import { FIELD_META, FIELD_PROFILES } from "../../helpers/categoryFields";
import { formatArea, formatCurrency, formatNumber } from "../../helpers/formatters";
import { PURPOSE_LABELS } from "../../helpers/propertyLabels";

function formatValue(field, value) {
  const meta = FIELD_META[field];
  if (meta.type === "boolean") return value ? "Sim" : "Não";
  if (meta.type === "area") return formatArea(value);
  if (meta.type === "money") return `${formatCurrency(value)}${field === "condoFee" ? "/mês" : field === "iptu" ? "/ano" : ""}`;
  if (field === "floor") return value === 0 ? "Térreo" : `${value}º`;
  return formatNumber(value);
}

// Tabela "Detalhes do imóvel": mostra apenas campos preenchidos e
// aplicáveis à categoria.
export function PropertyFacts({ property }) {
  const profile = FIELD_PROFILES[property.category?.fieldProfile];
  const featureFields = profile?.features ?? Object.keys(property.features || {});
  const detailFields = profile?.details ?? Object.keys(property.details || {});

  const rows = [
    ["Código", property.code],
    ["Tipo", property.category?.name],
    ["Finalidade", PURPOSE_LABELS[property.purpose]],
    ...featureFields.filter((f) => property.features?.[f] != null).map((f) => [FIELD_META[f].label, formatValue(f, property.features[f])]),
    ...detailFields.filter((f) => property.details?.[f] != null).map((f) => [FIELD_META[f].label, formatValue(f, property.details[f])]),
  ];

  return (
    <dl className="grid grid-cols-1 gap-x-10 sm:grid-cols-2">
      {rows.map(([label, value]) => (
        <div key={label} className="flex items-baseline justify-between gap-4 border-b border-line py-3 text-sm">
          <dt className="text-muted">{label}</dt>
          <dd className="tabular text-right font-semibold text-ink">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
