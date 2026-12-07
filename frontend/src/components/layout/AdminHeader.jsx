import { LogOut, Menu } from "lucide-react";

export function AdminHeader({ profile, onMenu, onLogout }) {
  const name = profile?.name || profile?.email || "Administrador";
  const initials = name.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join("");

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-line bg-white px-4 sm:px-6">
      <button type="button" onClick={onMenu} className="-ml-1 rounded p-2 text-ink lg:hidden" aria-label="Abrir menu">
        <Menu size={22} />
      </button>
      <div className="flex-1" />
      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold text-ink">{name}</p>
          <p className="text-xs text-muted">{profile?.role === "admin" ? "Administrador" : profile?.role || ""}</p>
        </div>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-light text-sm font-bold text-brand-dark" aria-hidden="true">
          {initials}
        </span>
        <button type="button" onClick={onLogout} className="rounded p-2 text-muted hover:bg-surface-muted hover:text-ink" aria-label="Sair" title="Sair">
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
