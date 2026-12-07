import { Check, ExternalLink } from "lucide-react";
import { PropertySpecs } from "./PropertySpecs";
import { PropertyFacts } from "./PropertyFacts";

function Block({ title, children }) {
  return (
    <section className="border-t border-line pt-8">
      <h2 className="mb-4 text-xl">{title}</h2>
      {children}
    </section>
  );
}

export function PropertyBody({ property }) {
  const { address } = property;
  const mapsQuery = encodeURIComponent(address.street ? address.fullAddress : `${address.neighborhood}, ${address.city} - ${address.state}`);

  return (
    <div className="min-w-0 space-y-8">
      <PropertySpecs features={property.features} area={property.mainArea} size="lg" className="rounded-lg bg-surface-muted px-5 py-4" />

      <Block title="Descrição">
        <div className="whitespace-pre-line leading-relaxed text-ink-soft">{property.description}</div>
      </Block>

      <Block title="Detalhes do imóvel">
        <PropertyFacts property={property} />
      </Block>

      {property.amenities?.length > 0 && (
        <Block title="Características e diferenciais">
          <ul className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {property.amenities.map((a) => (
              <li key={a} className="flex items-center gap-2 text-sm text-ink-soft">
                <Check size={16} className="shrink-0 text-success" aria-hidden="true" /> {a}
              </li>
            ))}
          </ul>
        </Block>
      )}

      {property.additionalInfo && (
        <Block title="Informações adicionais">
          <p className="whitespace-pre-line text-sm leading-relaxed text-ink-soft">{property.additionalInfo}</p>
        </Block>
      )}

      <Block title="Localização">
        <p className="text-ink-soft">{address.fullAddress}</p>
        {!address.street && <p className="mt-1 text-xs text-muted">Endereço exato informado pelo corretor no agendamento da visita.</p>}
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
        >
          Ver região no Google Maps <ExternalLink size={14} />
        </a>
      </Block>
    </div>
  );
}
