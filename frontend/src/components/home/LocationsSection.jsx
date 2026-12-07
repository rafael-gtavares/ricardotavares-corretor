import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useLocations } from "../../hooks/useCatalog";
import { SectionHeader } from "./SectionHeader";
import { plural } from "../../helpers/formatters";

// Regiões com imóveis disponíveis (dados reais do banco).
export function LocationsSection() {
  const { locations } = useLocations();
  const top = locations
    .flatMap((l) => l.neighborhoods.map((n) => ({ ...n, city: l.city })))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);
  if (!top.length) return null;

  return (
    <section className="section">
      <div className="container">
        <SectionHeader eyebrow="Por região" title="Onde estão nossos imóveis" />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {top.map((n) => (
            <li key={`${n.city}-${n.name}`}>
              <Link
                to={`/imoveis?${new URLSearchParams({ city: n.city, neighborhood: n.name })}`}
                className="group flex items-center justify-between rounded-lg border border-line px-4 py-4 transition-colors hover:border-ink/30"
              >
                <span>
                  <span className="block font-semibold text-ink">{n.name}</span>
                  <span className="text-sm text-muted">{n.city} · {plural(n.count, "imóvel", "imóveis")}</span>
                </span>
                <ArrowUpRight size={18} className="text-muted transition-colors group-hover:text-ink" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
