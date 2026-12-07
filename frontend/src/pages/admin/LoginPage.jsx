import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Lock } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { usePageMeta } from "../../hooks/usePageMeta";
import { Logo } from "../../components/layout/Logo";
import { Button } from "../../components/ui/Button";
import { TextField } from "../../components/ui/FormFields";
import { PageLoader } from "../../components/ui/Spinner";

// Login do painel. Não há cadastro público: administradores são provisionados
// pelo responsável (Firebase Console + npm run seed:admin).
export default function LoginPage() {
  const { user, loading, canAccessPanel, isConfigured, login, logout, resetPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  usePageMeta({ title: "Entrar no painel", noindex: true });

  if (loading) return <PageLoader />;
  if (user && canAccessPanel) return <Navigate to={location.state?.from || "/admin"} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      const role = await login(form.email.trim(), form.password);
      if (role !== "admin") {
        await logout();
        setError("Esta conta não tem permissão de administrador.");
        return;
      }
      navigate(location.state?.from || "/admin", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const forgot = async () => {
    setError(null);
    if (!form.email.trim()) return setError("Informe seu e-mail para receber o link de redefinição.");
    try {
      await resetPassword(form.email.trim());
      setNotice("Se o e-mail estiver cadastrado, você receberá um link para redefinir a senha.");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-muted px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center"><Logo /></div>
        <div className="rounded-lg border border-line bg-white p-6 shadow-card sm:p-8">
          <div className="mb-6 flex items-center gap-2">
            <Lock size={18} className="text-sand" />
            <h1 className="text-lg">Acesso administrativo</h1>
          </div>
          {!isConfigured ? (
            <p className="rounded bg-amber-50 p-3 text-sm text-warning">
              Login indisponível: configure as variáveis VITE_FIREBASE_* no frontend/.env.
            </p>
          ) : (
            <form onSubmit={submit} className="space-y-4" noValidate>
              <TextField label="E-mail" type="email" autoComplete="username" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} required />
              <TextField label="Senha" type="password" autoComplete="current-password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} required />
              {error && <p className="text-sm text-danger" role="alert">{error}</p>}
              {notice && <p className="text-sm text-success" role="status">{notice}</p>}
              <Button type="submit" className="w-full" loading={submitting}>Entrar</Button>
              <button type="button" onClick={forgot} className="w-full text-center text-sm text-muted hover:text-ink">
                Esqueci minha senha
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
