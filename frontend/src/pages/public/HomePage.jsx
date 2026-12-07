import { HeroSection } from "../../components/home/HeroSection";
import { PropertyShowcase } from "../../components/home/PropertyShowcase";
import { LocationsSection } from "../../components/home/LocationsSection";
import { AboutPreview } from "../../components/home/AboutPreview";
import { TestimonialsSection } from "../../components/home/TestimonialsSection";
import { ContactCta } from "../../components/home/ContactCta";
import { propertyApi } from "../../api/propertyApi";
import { usePageMeta } from "../../hooks/usePageMeta";

export default function HomePage() {
  usePageMeta({ path: "/" });
  return (
    <>
      <HeroSection />
      <PropertyShowcase
        loader={propertyApi.featured}
        eyebrow="Seleção do corretor"
        title="Imóveis em destaque"
        linkTo="/imoveis"
      />
      <PropertyShowcase
        loader={propertyApi.recent}
        eyebrow="Novidades"
        title="Cadastrados recentemente"
        linkTo="/imoveis?sort=recent"
        muted
      />
      <LocationsSection />
      <AboutPreview />
      <TestimonialsSection />
      <ContactCta />
    </>
  );
}
