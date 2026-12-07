import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { AdminSidebar } from "./AdminSidebar";
import { AdminHeader } from "./AdminHeader";
import { useAuth } from "../../context/AuthContext";
import { useAsync } from "../../hooks/useAsync";
import { usePageMeta } from "../../hooks/usePageMeta";
import { authApi } from "../../api/authApi";

export function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // Confirma a sessão no backend e obtém o perfil exibido no cabeçalho.
  const { data: profile, error } = useAsync(authApi.me, []);
  usePageMeta({ title: "Painel", noindex: true });

  useEffect(() => setMenuOpen(false), [location.pathname]);
  useEffect(() => {
    if (error?.status === 401 || error?.status === 403) logout();
  }, [error, logout]);

  const handleLogout = async () => {
    await logout();
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-surface-muted">
      <AdminSidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="lg:pl-64">
        <AdminHeader profile={profile} onMenu={() => setMenuOpen(true)} onLogout={handleLogout} />
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
