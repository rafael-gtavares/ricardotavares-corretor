import { Phone } from "lucide-react";
import { Button } from "../ui/Button";
import { WhatsAppIcon } from "../ui/WhatsAppIcon";
import { LeadForm } from "../forms/LeadForm";
import { site } from "../../config/site";
import { buildWhatsAppLink, propertyWhatsAppMessage } from "../../helpers/whatsapp";
import { isClosedStatus } from "../../helpers/propertyLabels";
import brokerPhoto from "../../assets/foto-ricardo.webp";

// Caixa de contato da página do imóvel: corretor, WhatsApp e formulário.
export function PropertyContactBox({ property, url }) {
  const whatsapp = buildWhatsAppLink(site.whatsapp, propertyWhatsAppMessage(property, url));
  const closed = isClosedStatus(property.status);

  return (
    <div className="rounded-lg border border-line bg-white p-5 shadow-card">
      <div className="flex items-center gap-3">
        <img src={brokerPhoto} alt={site.brokerName} className="h-12 w-12 rounded-full object-cover object-[50%_30%]" loading="lazy" />
        <div>
          <p className="text-sm font-semibold text-ink">{site.brokerName}</p>
          <p className="text-xs text-muted">Corretor de imóveis{site.creci ? ` · CRECI ${site.creci}` : ""}</p>
        </div>
      </div>

      {closed ? (
        <p className="mt-5 rounded bg-surface-muted p-3 text-sm text-ink-soft">
          Este imóvel não está mais disponível. Fale com o corretor para conhecer opções semelhantes.
        </p>
      ) : null}

      <div className="mt-5 space-y-2">
        {whatsapp && (
          <Button href={whatsapp} target="_blank" rel="noopener noreferrer" variant="whatsapp" className="w-full">
            <WhatsAppIcon size={18} /> {closed ? "Pedir opções semelhantes" : "Conversar no WhatsApp"}
          </Button>
        )}
        {site.phone && (
          <Button href={`tel:+${site.whatsapp}`} variant="outline" className="w-full">
            <Phone size={16} /> {site.phone}
          </Button>
        )}
      </div>

      <div className="my-5 flex items-center gap-3 text-xs text-muted">
        <span className="h-px flex-1 bg-line" /> ou envie uma mensagem <span className="h-px flex-1 bg-line" />
      </div>
      <LeadForm
        compact
        source="detalhe"
        propertyId={property._id}
        submitLabel="Tenho interesse"
        defaultMessage={`Olá! Gostaria de mais informações sobre o imóvel ${property.code}.`}
      />
    </div>
  );
}
