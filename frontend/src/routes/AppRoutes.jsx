import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import { PublicLayout } from "../components/layout/PublicLayout";
import { PageLoader } from "../components/ui/Spinner";
import HomePage from "../pages/public/HomePage";
import PropertyListPage from "../pages/public/PropertyListPage";
import PropertyDetailPage from "../pages/public/PropertyDetailPage";
import NotFoundPage from "../pages/public/NotFoundPage";

// Páginas secundárias e todo o painel são carregados sob demanda.
const AboutPage = lazy(() => import("../pages/public/AboutPage"));
const ContactPage = lazy(() => import("../pages/public/ContactPage"));
const PrivacyPage = lazy(() => import("../pages/public/PrivacyPage"));
const AdminRoutes = lazy(() => import("./AdminRoutes"));

export function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="admin/*" element={<AdminRoutes />} />
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="imoveis" element={<PropertyListPage />} />
          <Route path="imoveis/:slug" element={<PropertyDetailPage />} />
          <Route path="sobre" element={<AboutPage />} />
          <Route path="contato" element={<ContactPage />} />
          <Route path="privacidade" element={<PrivacyPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
