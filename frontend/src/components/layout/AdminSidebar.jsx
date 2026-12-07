import { NavLink } from "react-router-dom";
import { ExternalLink, X } from "lucide-react";
import { Logo } from "./Logo";
import { ADMIN_NAV } from "./adminNavigation";

export function AdminSidebar({ open, onClose }) {
  const link = ({ isActive }) =>
    `flex items-center gap-3 rounded px-3 py-2.5 text-sm font-medium transition-colors ${
      isActive ? "bg-white/10 text-white" : "text-white/65 hover:bg-white/5 hover:text-white"
    }`;

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-ink/50 lg:hidden" onClick={onClose} aria-hidden="true" />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-ink transition-transform duration-200 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Menu do painel"
      >
        <div className="flex h-16 items-center justify-between px-5">
          <Logo light to="/admin" />
          <button type="button" onClick={onClose} className="rounded p-1 text-white/70 lg:hidden" aria-label="Fechar menu">
            <X size={20} />
          </button>
        </div>
        <p className="px-5 pb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">Painel</p>
        <nav className="flex-1 space-y-0.5 px-3">
          {ADMIN_NAV.map(({ label, to, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={link} onClick={onClose}>
              <Icon size={18} strokeWidth={1.75} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-white/10 p-3">
          <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded px-3 py-2.5 text-sm text-white/65 hover:text-white">
            <ExternalLink size={18} strokeWidth={1.75} /> Ver site
          </a>
        </div>
      </aside>
    </>
  );
}
