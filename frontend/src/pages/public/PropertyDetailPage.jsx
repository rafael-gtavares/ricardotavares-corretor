import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAsync } from "../../hooks/useAsync";
import { usePageMeta } from "../../hooks/usePageMeta";
import { propertyApi } from "../../api/propertyApi";
import { site } from "../../config/site";
import { resolveImageUrl } from "../../helpers/imageUrl";
import { propertyWhatsAppMessage } from "../../helpers/whatsapp";
import { PageLoader } from "../../components/ui/Spinner";
import { ErrorState } from "../../components/ui/EmptyState";
import { Gallery } from "../../components/property/Gallery";
import { PropertyHeader } from "../../components/property/PropertyHeader";
import { PropertyBody } from "../../components/property/PropertyBody";
import { PropertyContactBox } from "../../components/property/PropertyContactBox";
import { RelatedProperties } from "../../components/property/RelatedProperties";
import { WhatsAppFloat } from "../../components/layout/WhatsAppFloat";
import NotFoundPage from "./NotFoundPage";

export default function PropertyDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { data: property, loading, error, reload } = useAsync(() => propertyApi.getBySlug(slug), [slug]);

  // Slug desatualizado (título mudou): redireciona para a URL canônica.
  useEffect(() => {
    if (property && property.slug !== slug) navigate(`/imoveis/${property.slug}`, { replace: true });
  }, [property, slug, navigate]);

  usePageMeta({
    title: property ? `${property.title} — ${property.code}` : undefined,
    description: property?.description?.slice(0, 160),
    image: resolveImageUrl(property?.cover?.url),
    path: property ? `/imoveis/${property.slug}` : undefined,
  });

  if (loading) return <PageLoader label="Carregando imóvel..." />;
  if (error?.status === 404) return <NotFoundPage message="Este imóvel não existe ou foi removido." />;
  if (error) return <div className="container py-16"><ErrorState error={error} onRetry={reload} /></div>;

  const url = `${site.url}/imoveis/${property.slug}`;

  return (
    <>
      <article className="container py-6 sm:py-8">
        <PropertyHeader property={property} url={url} />
        <div className="mt-6">
          <Gallery images={property.images} title={property.title} />
        </div>
        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px]">
          <PropertyBody property={property} />
          <aside aria-label="Contato">
            <div className="lg:sticky lg:top-24">
              <PropertyContactBox property={property} url={url} />
            </div>
          </aside>
        </div>
      </article>
      <RelatedProperties slug={property.slug} />
      <WhatsAppFloat message={propertyWhatsAppMessage(property, url)} />
    </>
  );
}
