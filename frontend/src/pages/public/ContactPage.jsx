import { Mail, MapPin, Phone } from "lucide-react";
import { LeadForm } from "../../components/forms/LeadForm";
import { Button } from "../../components/ui/Button";
import { WhatsAppIcon } from "../../components/ui/WhatsAppIcon";
import { usePageMeta } from "../../hooks/usePageMeta";
import { site } from "../../config/site";
import { buildWhatsAppLink, GENERAL_WHATSAPP_MESSAGE } from "../../helpers/whatsapp";

export default function ContactPage() {
  usePageMeta({ title: "Contato", description: `Fale com ${site.brokerName}: WhatsApp, telefone, e-mail ou formulário.` });
  const whatsapp = buildWhatsAppLink(site.whatsapp, GENERAL_WHATSAPP_MESSAGE);

  return (
    <section className="section">
      <div className="container grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="eyebrow">Contato</p>
          <h1 className="mt-3 text-4xl">Fale comigo</h1>
          <p className="mt-4 text-ink-soft">Dúvidas, visitas ou avaliação do seu imóvel? Estou à disposição.</p>

          <ul className="mt-8 space-y-5">
            {site.phone && (
              <li className="flex items-start gap-3">
                <Phone size={20} className="mt-0.5 text-sand" />
                <div>
                  <p className="text-sm text-muted">Telefone e WhatsApp</p>
                  <a href={`tel:+${site.whatsapp}`} className="font-semibold text-ink hover:text-brand">{site.phone}</a>
                </div>
              </li>
            )}
            {site.email && (
              <li className="flex items-start gap-3">
                <Mail size={20} className="mt-0.5 text-sand" />
                <div>
                  <p className="text-sm text-muted">E-mail</p>
                  <a href={`mailto:${site.email}`} className="break-all font-semibold text-ink hover:text-brand">{site.email}</a>
                </div>
              </li>
            )}
            {site.serviceArea && (
              <li className="flex items-start gap-3">
                <MapPin size={20} className="mt-0.5 text-sand" />
                <div>
                  <p className="text-sm text-muted">Região de atendimento</p>
                  <p className="font-semibold text-ink">{site.serviceArea}</p>
                </div>
              </li>
            )}
          </ul>

          {whatsapp && (
            <Button href={whatsapp} target="_blank" rel="noopener noreferrer" variant="whatsapp" size="lg" className="mt-8">
              <WhatsAppIcon size={18} /> Conversar no WhatsApp
            </Button>
          )}
        </div>

        <div className="rounded-lg border border-line bg-white p-6 sm:p-8">
          <h2 className="mb-6 text-xl">Envie uma mensagem</h2>
          <LeadForm source="contato" />
        </div>
      </div>
    </section>
  );
}
