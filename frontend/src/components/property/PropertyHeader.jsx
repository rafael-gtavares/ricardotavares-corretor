import { Link } from "react-router-dom";
import { ChevronRight, MapPin } from "lucide-react";
import { Badge } from "../ui/Badge";
import { StatusBadge } from "./PropertyBadges";
import { ShareButtons } from "./ShareButtons";
import { formatCurrency, formatPrice } from "../../helpers/formatters";
import { PURPOSE_LABELS } from "../../helpers/propertyLabels";

export function PropertyHeader({ property, url }) {
  const { address, details = {} } = property;
  return (
    <header>
      <nav aria-label="Trilha de navegação" className="mb-5">
        <ol className="flex flex-wrap items-center gap-1 text-xs text-muted">
          <li><Link to="/" className="hover:text-ink">Início</Link></li>
          <ChevronRight size={12} aria-hidden="true" />
          <li><Link to={`/imoveis?purpose=${property.purpose}`} className="hover:text-ink">{PURPOSE_LABELS[property.purpose]}</Link></li>
          <ChevronRight size={12} aria-hidden="true" />
          <li><Link to={`/imoveis?city=${encodeURIComponent(address.city)}`} className="hover:text-ink">{address.city}</Link></li>
          <ChevronRight size={12} aria-hidden="true" />
          <li aria-current="page" className="font-medium text-ink-soft">{property.code}</li>
        </ol>
      </nav>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="dark">{PURPOSE_LABELS[property.purpose]}</Badge>
            <Badge tone="sand">{property.category?.name}</Badge>
            {property.status !== "disponivel" && <StatusBadge status={property.status} />}
            <span className="text-xs text-muted">Cód. {property.code}</span>
          </div>
          <h1 className="mt-3 text-2xl leading-tight sm:text-3xl lg:text-[34px]">{property.title}</h1>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
            <MapPin size={15} aria-hidden="true" /> {address.fullAddress}
          </p>
        </div>

        <div className="shrink-0 lg:text-right">
          <p className="tabular text-3xl font-extrabold text-ink">{formatPrice(property.price, property.purpose)}</p>
          {(details.condoFee || details.iptu) && (
            <p className="mt-1 text-sm text-muted">
              {details.condoFee ? `Condomínio ${formatCurrency(details.condoFee)}` : ""}
              {details.condoFee && details.iptu ? " · " : ""}
              {details.iptu ? `IPTU ${formatCurrency(details.iptu)}/ano` : ""}
            </p>
          )}
        </div>
      </div>

      <div className="mt-5">
        <ShareButtons url={url} title={`${property.title} — ${property.code}`} />
      </div>
    </header>
  );
}
