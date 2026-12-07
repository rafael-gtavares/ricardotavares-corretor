import { useNavigate } from "react-router-dom";
import { adminPropertyApi } from "../../api/propertyApi";
import { useAdminCategories } from "../../hooks/useAdminCategories";
import { useToast } from "../../context/FeedbackContext";
import { PageHeader } from "../../components/admin/PageHeader";
import { PropertyForm } from "../../components/admin/property-form/PropertyForm";
import { PageLoader } from "../../components/ui/Spinner";
import { ErrorState } from "../../components/ui/EmptyState";

export default function PropertyCreatePage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { categories, loading, error, reload } = useAdminCategories();

  const handleSubmit = async (payload) => {
    const created = await adminPropertyApi.create(payload);
    toast.success(`Imóvel ${created.code} cadastrado. Agora adicione as fotos.`);
    navigate(`/admin/imoveis/${created._id}/editar#fotos`, { replace: true });
  };

  return (
    <>
      <PageHeader title="Cadastrar imóvel" description="As fotos podem ser enviadas logo após salvar." />
      {loading ? <PageLoader /> : error ? <ErrorState error={error} onRetry={reload} /> : (
        <PropertyForm categories={categories} onSubmit={handleSubmit} submitLabel="Cadastrar e adicionar fotos" onCancel={() => navigate("/admin/imoveis")} />
      )}
    </>
  );
}
