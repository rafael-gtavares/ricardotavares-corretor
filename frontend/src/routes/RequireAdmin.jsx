import { Navigate, useLocation } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { PageLoader } from "../components/ui/Spinner";
import { Button } from "../components/ui/Button";

// Proteção de interface das rotas /admin. A segurança real está no backend,
// que valida o token e o papel em TODA requisição administrativa.
export function RequireAdmin({ children }) {
  const { user, loading, canAccessPanel, logout } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader label="Verificando sessão..." />;
  if (!user) return <Navigate to="/admin/login" replace state={{ from: location.pathname + location.search }} />;

  if (!canAccessPanel) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <ShieldAlert size={36} className="text-danger" />
        <h1 className="text-2xl">Acesso não autorizado</h1>
        <p className="max-w-md text-muted">
          A conta <strong>{user.email}</strong> não tem permissão de administrador. Peça ao responsável para liberar o
          acesso (npm run seed:admin) e entre novamente.
        </p>
        <Button variant="outline" onClick={logout}>Sair</Button>
      </div>
    );
  }
  return children;
}
