import { useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import { adminPropertyApi } from "../../api/propertyApi";
import { useAsync } from "../../hooks/useAsync";
import { useAdminCategories } from "../../hooks/useAdminCategories";
import { useToast } from "../../context/FeedbackContext";
import { PageHeader } from "../../components/admin/PageHeader";
import { PropertyForm } from "../../components/admin/property-form/PropertyForm";
import { FormSection } from "../../components/admin/property-form/FormSection";
import { ImageManager } from "../../components/admin/ImageManager";
import { Button } from "../../components/ui/Button";
import { PageLoader } from "../../components/ui/Spinner";
import { ErrorState } from "../../components/ui/EmptyState";

export default function PropertyEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hash } = useLocation();
  const toast = useToast();
  const { data: property, loading, error, reload } = useAsync(() => adminPropertyApi.get(id), [id]);
  const categoriesState = useAdminCategories();

  useEffect(() => {
    if (property && hash === "#fotos") document.getElementById("fotos")?.scrollIntoView({ behavior: "smooth" });
  }, [property, hash]);

  if (loading || categoriesState.loading) return <PageLoader />;
  if (error || categoriesState.error) return <ErrorState error={error || categoriesState.error} onRetry={reload} />;

  const handleSubmit = async (payload) => {
    await adminPropertyApi.update(id, payload);
    toast.success("Alterações salvas.");
    navigate(`/admin/imoveis/${id}`);
  };

  return (
    <>
      <PageHeader
        title={`Editar ${property.code}`}
        description={property.title}
        actions={
          <Button href={`/imoveis/${property.slug}`} target="_blank" rel="noopener noreferrer" variant="outline" size="sm">
            <ExternalLink size={15} /> Ver no site
          </Button>
        }
      />
      <div className="space-y-5">
        <div id="fotos" className="scroll-mt-24">
          <FormSection title="Fotografias" description="A primeira foto (capa) aparece nos cards e no compartilhamento.">
            <ImageManager propertyId={property._id} initialImages={property.images} />
          </FormSection>
        </div>
        <PropertyForm initial={property} categories={categoriesState.categories} onSubmit={handleSubmit} submitLabel="Salvar alterações" onCancel={() => navigate(`/admin/imoveis/${id}`)} />
      </div>
    </>
  );
}
