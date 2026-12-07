import { Link } from "react-router-dom";
import { Info, Instagram, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "./Logo";
import { PUBLIC_NAV } from "./navigation";
import { site } from "../../config/site";
import { useCategories } from "../../hooks/useCatalog";

export function Footer() {
  const { categories } = useCategories();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink text-white/70">
      <div className="container grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo light />
          <p className="max-w-xs text-sm leading-relaxed">
            Consultoria imobiliária personalizada com {site.brokerName}
            {site.serviceArea ? ` em ${site.serviceArea}` : ""}.
          </p>
          {site.creci && <p className="text-xs font-semibold uppercase tracking-wider text-white/50">CRECI {site.creci}</p>}
        </div>

        <div>
          <h2 className="mb-4 text-sm font-semibold text-white">Navegação</h2>
          <ul className="space-y-2.5 text-sm">
            {PUBLIC_NAV.map((item) => (
              <li key={item.label}>
                <Link to={item.to} className="hover:text-white">{item.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="mb-4 text-sm font-semibold text-white">Tipos de imóvel</h2>
          <ul className="space-y-2.5 text-sm">
            {categories.map((c) => (
              <li key={c._id}>
                <Link to={`/imoveis?category=${c.slug}`} className="hover:text-white">{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="mb-4 text-sm font-semibold text-white">Contato</h2>
          <ul className="space-y-3 text-sm">
            {site.phone && (
              <li className="flex items-center gap-2.5">
                <Phone size={15} className="shrink-0" />
                <a href={`tel:+${site.whatsapp}`} className="hover:text-white">{site.phone}</a>
              </li>
            )}
            {site.email && (
              <li className="flex items-center gap-2.5">
                <Mail size={15} className="shrink-0" />
                <a href={`mailto:${site.email}`} className="break-all hover:text-white">{site.email}</a>
              </li>
            )}
            {site.serviceArea && (
              <li className="flex items-center gap-2.5">
                <MapPin size={15} className="shrink-0" /> {site.serviceArea}
              </li>
            )}
            {site.instagram && (
              <li className="flex items-center gap-2.5">
                <Instagram size={15} className="shrink-0" />
                <a href={site.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-white">Instagram</a>
              </li>
            )}
          </ul>
        </div>
      </div>

      {site.demoMode && (
        <div className="border-t border-white/10 bg-warning/25" role="note">
          <p className="container flex items-start gap-2.5 py-4 text-sm text-white">
            <Info size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>
              <strong className="font-semibold">Site em desenvolvimento.</strong> Os imóveis, fotos, preços e
              depoimentos exibidos são fictícios, apenas para demonstração.
            </span>
          </p>
        </div>
      )}


      <div className="border-t border-white/10">
        <div className="container flex flex-col gap-3 py-5 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {site.name}. Todos os direitos reservados.</p>

          <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-6">
            <Link to="/privacidade" className="hover:text-white">
              Política de privacidade
            </Link>
          </div>

          <p className="text-center sm:absolute sm:left-1/2 sm:-translate-x-1/2">
            Desenvolvido por {" "}
            <a
              href="https://www.linkedin.com/in/SEU-PERFIL/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-white/80 underline-offset-2 hover:text-white hover:underline"
            >
              Rafael Tavares
            </a>
          </p>
        </div>
      </div>

    </footer>
  );
}
