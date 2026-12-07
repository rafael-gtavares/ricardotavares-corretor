import { Button } from "../ui/Button";
import { site } from "../../config/site";
import brokerPhoto from "../../assets/foto-ricardo.webp";

export function AboutPreview() {
  return (
    <section className="section">
      <div className="container grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div className="relative mx-auto w-full max-w-md">
          <img src={brokerPhoto} alt={`${site.brokerName}, corretor de imóveis`} loading="lazy" className="aspect-[4/5] w-full rounded-lg object-cover object-[50%_25%]" />
          <div className="absolute -bottom-4 -right-4 -z-10 hidden h-full w-full rounded-lg border border-sand/40 sm:block" aria-hidden="true" />
        </div>
        <div>
          <p className="eyebrow">Sua confiança é meu foco</p>
          <h2 className="mt-2 text-3xl sm:text-4xl">{site.brokerName}</h2>
          <p className="mt-5 text-lg leading-relaxed text-ink-soft">
            Com a experiência de quem conhece o valor de um bom investimento, transformo a burocracia do mercado imobiliário em
            um processo seguro e transparente.
          </p>
          <p className="mt-3 leading-relaxed text-muted">Especialista em unir a história da sua família ao imóvel ideal.</p>
          {site.creci && <p className="mt-5 text-sm font-semibold uppercase tracking-wider text-ink">CRECI {site.creci}</p>}
          <div className="mt-8 flex flex-wrap gap-3">
            <Button to="/sobre" variant="dark">Conheça o corretor</Button>
            <Button to="/contato" variant="outline">Fale comigo</Button>
          </div>
        </div>
      </div>
    </section>
  );
}
