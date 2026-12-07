import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Menu, Phone, X } from "lucide-react";
import { Logo } from "./Logo";
import { PUBLIC_NAV } from "./navigation";
import { Button } from "../ui/Button";
import { WhatsAppIcon } from "../ui/WhatsAppIcon";
import { site } from "../../config/site";
import { buildWhatsAppLink, GENERAL_WHATSAPP_MESSAGE } from "../../helpers/whatsapp";

// Destaca Comprar/Alugar conforme ?purpose= da URL.
function useIsActive() {
  const location = useLocation();
  return (to) => {
    const [path, query = ""] = to.split("?");
    if (location.pathname !== path) return false;
    const purpose = new URLSearchParams(location.search).get("purpose") || "";
    return (new URLSearchParams(query).get("purpose") || "") === purpose;
  };
}

export function Header() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const isActive = useIsActive();
  const whatsapp = buildWhatsAppLink(site.whatsapp, GENERAL_WHATSAPP_MESSAGE);

  useEffect(() => setOpen(false), [location.pathname, location.search]);

  const linkClass = (to) =>
    `text-sm font-medium transition-colors ${isActive(to) ? "text-ink" : "text-ink-soft hover:text-ink"}`;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="container flex h-16 items-center justify-between gap-6 lg:h-[72px]">
        <Logo />

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Principal">
          {PUBLIC_NAV.map((item) => (
            <NavLink key={item.label} to={item.to} className={() => linkClass(item.to)}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-5 lg:flex">
          {site.phone && (
            <a href={`tel:+${site.whatsapp}`} className="flex items-center gap-2 text-sm font-medium text-ink-soft hover:text-ink">
              <Phone size={15} /> {site.phone}
            </a>
          )}
          {whatsapp && (
            <Button href={whatsapp} target="_blank" rel="noopener noreferrer" variant="whatsapp" size="sm">
              <WhatsAppIcon size={16} /> WhatsApp
            </Button>
          )}
        </div>

        <button
          type="button"
          className="-mr-2 rounded p-2 text-ink lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Fechar menu" : "Abrir menu"}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <nav id="mobile-menu" className="animate-fade-in border-t border-line bg-white lg:hidden" aria-label="Menu móvel">
          <ul className="container flex flex-col py-3">
            {PUBLIC_NAV.map((item) => (
              <li key={item.label}>
                <NavLink to={item.to} className="block py-3 text-base font-medium text-ink">
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
          {whatsapp && (
            <div className="container pb-5">
              <Button href={whatsapp} target="_blank" rel="noopener noreferrer" variant="whatsapp" className="w-full">
                <WhatsAppIcon size={18} /> Conversar no WhatsApp
              </Button>
            </div>
          )}
        </nav>
      )}
    </header>
  );
}
