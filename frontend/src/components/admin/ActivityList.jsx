import { Link } from "react-router-dom";
import { StatusBadge } from "../property/PropertyBadges";
import { formatDate, formatPrice } from "../../helpers/formatters";

// Lista compacta de imóveis (últimos cadastrados / atualizados).
export function ActivityList({ items = [], dateField = "createdAt" }) {
  if (!items.length) return <p className="text-sm text-muted">Nada por aqui ainda.</p>;
  return (
    <ul className="-my-2 divide-y divide-line">
      {items.map((p) => (
        <li key={p._id}>
          <Link to={`/admin/imoveis/${p._id}`} className="flex items-center justify-between gap-3 py-2.5 hover:text-brand">
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-ink">{p.title}</span>
              <span className="text-xs text-muted">{p.code} · {formatPrice(p.price, p.purpose)} · {formatDate(p[dateField])}</span>
            </span>
            <StatusBadge status={p.status} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
