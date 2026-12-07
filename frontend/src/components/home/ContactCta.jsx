import { Button } from "../ui/Button";
import { WhatsAppIcon } from "../ui/WhatsAppIcon";
import { site } from "../../config/site";
import { buildWhatsAppLink } from "../../helpers/whatsapp";

export function ContactCta() {
  const whatsapp = buildWhatsAppLink(site.whatsapp, "Olá! Quero anunciar meu imóvel com o Ricardo Tavares.");
  return (
    <section className="bg-ink">
      <div className="container flex flex-col gap-8 py-14 sm:py-16 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <h2 className="text-2xl !text-white sm:text-3xl">Quer vender ou alugar seu imóvel?</h2>
          <p className="mt-3 text-white/70">
            Avaliação cuidadosa, divulgação profissional e acompanhamento em cada etapa da negociação.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {whatsapp && (
            <Button href={whatsapp} target="_blank" rel="noopener noreferrer" variant="whatsapp" size="lg">
              <WhatsAppIcon size={18} /> Falar no WhatsApp
            </Button>
          )}
          <Button to="/contato" variant="light" size="lg">Enviar mensagem</Button>
        </div>
      </div>
    </section>
  );
}
