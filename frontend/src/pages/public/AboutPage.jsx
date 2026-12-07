import { Handshake, ShieldCheck, Search } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { WhatsAppIcon } from "../../components/ui/WhatsAppIcon";
import { usePageMeta } from "../../hooks/usePageMeta";
import { site } from "../../config/site";
import { buildWhatsAppLink, GENERAL_WHATSAPP_MESSAGE } from "../../helpers/whatsapp";
import brokerPhoto from "../../assets/foto-ricardo.webp";

// Pilares de atendimento (texto institucional genérico, sem dados inventados).
const PILLARS = [
  { icon: Search, title: "Busca orientada", text: "Entendo o que sua família precisa antes de sugerir imóveis, para visitar apenas o que faz sentido." },
  { icon: ShieldCheck, title: "Segurança na negociação", text: "Acompanhamento da documentação e de cada etapa, com transparência do início ao fim." },
  { icon: Handshake, title: "Atendimento próximo", text: "Contato direto com o corretor pelo WhatsApp, telefone ou e-mail." },
];

export default function AboutPage() {
  usePageMeta({ title: `Sobre ${site.brokerName}`, description: `Conheça ${site.brokerName}, corretor de imóveis.` });
  const whatsapp = buildWhatsAppLink(site.whatsapp, GENERAL_WHATSAPP_MESSAGE);

  return (
    <>
      <section className="section">
        <div className="container grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <div>
            <p className="eyebrow">Sobre o corretor</p>
            <h1 className="mt-3 text-4xl sm:text-5xl">{site.brokerName}</h1>
            <p className="mt-6 text-lg leading-relaxed text-ink-soft">
              Com a experiência de quem conhece o valor de um bom investimento, transformo a burocracia do mercado imobiliário
              em um processo seguro e transparente.
            </p>
            <p className="mt-4 leading-relaxed text-muted">
              Especialista em unir a história da sua família ao imóvel ideal, ofereço consultoria personalizada para quem deseja
              comprar, vender ou alugar{site.serviceArea ? ` em ${site.serviceArea}` : ""}.
            </p>
            {site.creci && <p className="mt-6 text-sm font-semibold uppercase tracking-wider text-ink">CRECI {site.creci}</p>}
            <div className="mt-8 flex flex-wrap gap-3">
              {whatsapp && (
                <Button href={whatsapp} target="_blank" rel="noopener noreferrer" variant="whatsapp">
                  <WhatsAppIcon size={18} /> Conversar no WhatsApp
                </Button>
              )}
              <Button to="/imoveis" variant="outline">Ver imóveis</Button>
            </div>
          </div>
          <img src={brokerPhoto} alt={site.brokerName} className="mx-auto aspect-[4/5] w-full max-w-md rounded-lg object-cover object-[50%_25%]" />
        </div>
      </section>

      <section className="section bg-surface-muted">
        <div className="container grid gap-6 md:grid-cols-3">
          {PILLARS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-lg border border-line bg-white p-6">
              <Icon size={24} strokeWidth={1.75} className="text-sand" />
              <h2 className="mt-4 text-lg">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
