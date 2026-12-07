import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import { PropertyImage } from "./PropertyImage";
import { PropertySpecs } from "./PropertySpecs";
import { PropertyImageBadges } from "./PropertyBadges";
import { WhatsAppIcon } from "../ui/WhatsAppIcon";
import { site } from "../../config/site";
import { formatCurrency, formatPrice } from "../../helpers/formatters";
import { buildWhatsAppLink, propertyWhatsAppMessage } from "../../helpers/whatsapp";

export function PropertyCard({ property, eager = false }) {
  const href = `/imoveis/${property.slug}`;
  const whatsapp = buildWhatsAppLink(site.whatsapp, propertyWhatsAppMessage(property, `${site.url}${href}`));

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-line bg-white transition-shadow duration-200 hover:shadow-raised">
      <Link to={href} className="flex flex-1 flex-col" aria-label={`${property.title} — ${property.code}`}>
        <div className="relative aspect-[4/3] overflow-hidden bg-surface-muted">
          <PropertyImage
            src={property.cover?.thumbUrl || property.cover?.url}
            alt={property.title}
            eager={eager}
            className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <PropertyImageBadges property={property} />
        </div>

        <div className="flex flex-1 flex-col gap-2.5 p-4">
          <p className="flex items-center gap-1 text-xs font-medium text-muted">
            <MapPin size={13} aria-hidden="true" />
            {property.category?.name} · {property.address.neighborhood}, {property.address.city}
          </p>
          <h3 className="line-clamp-2 text-[15px] font-semibold leading-snug text-ink">{property.title}</h3>
          <PropertySpecs features={property.features} area={property.mainArea} />
        </div>
      </Link>

      <div className="flex items-end justify-between gap-3 border-t border-line px-4 py-3">
        <div>
          <p className="tabular text-lg font-bold text-ink">{formatPrice(property.price, property.purpose)}</p>
          <p className="text-xs text-muted">
            Cód. {property.code}
            {property.condoFee ? ` · Cond. ${formatCurrency(property.condoFee)}` : ""}
          </p>
        </div>
        {whatsapp && (
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-[#1f8f4e] transition-colors hover:border-[#1f8f4e] hover:bg-[#1f8f4e] hover:text-white"
            aria-label={`Falar sobre o imóvel ${property.code} no WhatsApp`}
          >
            <WhatsAppIcon size={18} />
          </a>
        )}
      </div>
    </article>
  );
}

export function PropertyCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-white" aria-hidden="true">
      <div className="aspect-[4/3] animate-pulse bg-surface-muted" />
      <div className="space-y-3 p-4">
        <div className="h-3 w-1/2 animate-pulse rounded bg-surface-muted" />
        <div className="h-4 w-4/5 animate-pulse rounded bg-surface-muted" />
        <div className="h-3 w-2/3 animate-pulse rounded bg-surface-muted" />
        <div className="h-6 w-1/3 animate-pulse rounded bg-surface-muted" />
      </div>
    </div>
  );
}
