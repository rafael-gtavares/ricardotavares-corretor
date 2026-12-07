import { Badge } from "../ui/Badge";
import { PURPOSE_LABELS, STATUS_LABELS, STATUS_TONES } from "../../helpers/propertyLabels";

// Selo de status (usado no site e no painel).
export function StatusBadge({ status }) {
  return <Badge tone={STATUS_TONES[status]}>{STATUS_LABELS[status] || status}</Badge>;
}

// Selos sobre a foto do card: finalidade, destaque e status não disponível.
export function PropertyImageBadges({ property }) {
  return (
    <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
      <Badge tone="dark">{PURPOSE_LABELS[property.purpose]}</Badge>
      {property.featured && <Badge tone="light">Destaque</Badge>}
      {property.status !== "disponivel" && <Badge tone="light">{STATUS_LABELS[property.status]}</Badge>}
    </div>
  );
}
