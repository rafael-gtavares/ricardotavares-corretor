import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "../context/AuthProvider";
import { RequireAdmin } from "./RequireAdmin";
import { AdminLayout } from "../components/layout/AdminLayout";
import { PageLoader } from "../components/ui/Spinner";
import LoginPage from "../pages/admin/LoginPage";

const DashboardPage = lazy(() => import("../pages/admin/DashboardPage"));
const PropertiesPage = lazy(() => import("../pages/admin/PropertiesPage"));
const PropertyCreatePage = lazy(() => import("../pages/admin/PropertyCreatePage"));
const PropertyEditPage = lazy(() => import("../pages/admin/PropertyEditPage"));
const PropertyViewPage = lazy(() => import("../pages/admin/PropertyViewPage"));
const LeadsPage = lazy(() => import("../pages/admin/LeadsPage"));
const CategoriesPage = lazy(() => import("../pages/admin/CategoriesPage"));
const TestimonialsPage = lazy(() => import("../pages/admin/TestimonialsPage"));

// Painel administrativo, carregado sob demanda (inclui o SDK do Firebase).
export default function AdminRoutes() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="login" element={<LoginPage />} />
        <Route
          element={
            <RequireAdmin>
              <AdminLayout />
            </RequireAdmin>
          }
        >
          <Route index element={<Suspense fallback={<PageLoader />}><DashboardPage /></Suspense>} />
          <Route path="imoveis" element={<Suspense fallback={<PageLoader />}><PropertiesPage /></Suspense>} />
          <Route path="imoveis/novo" element={<Suspense fallback={<PageLoader />}><PropertyCreatePage /></Suspense>} />
          <Route path="imoveis/:id" element={<Suspense fallback={<PageLoader />}><PropertyViewPage /></Suspense>} />
          <Route path="imoveis/:id/editar" element={<Suspense fallback={<PageLoader />}><PropertyEditPage /></Suspense>} />
          <Route path="contatos" element={<Suspense fallback={<PageLoader />}><LeadsPage /></Suspense>} />
          <Route path="categorias" element={<Suspense fallback={<PageLoader />}><CategoriesPage /></Suspense>} />
          <Route path="depoimentos" element={<Suspense fallback={<PageLoader />}><TestimonialsPage /></Suspense>} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}
