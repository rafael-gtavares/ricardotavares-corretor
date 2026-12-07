import { X } from "lucide-react";
import { formatCurrency } from "../../helpers/formatters";
import { useCategories } from "../../hooks/useCatalog";

// Chips removíveis com os filtros aplicados.
export function ActiveFilters({ filters, onChange }) {
  const { categories } = useCategories();
  const chips = [];
  const add = (label, changes) => chips.push({ label, changes });

  if (filters.q) add(`"${filters.q}"`, { q: "" });
  if (filters.category) add(categories.find((c) => c.slug === filters.category)?.name || filters.category, { category: "" });
  if (filters.city) add(filters.city, { city: "", neighborhood: "" });
  if (filters.neighborhood) add(filters.neighborhood, { neighborhood: "" });
  if (filters.minPrice) add(`A partir de ${formatCurrency(Number(filters.minPrice))}`, { minPrice: "" });
  if (filters.maxPrice) add(`Até ${formatCurrency(Number(filters.maxPrice))}`, { maxPrice: "" });
  if (filters.bedrooms) add(`${filters.bedrooms}+ quartos`, { bedrooms: "" });
  if (filters.bathrooms) add(`${filters.bathrooms}+ banheiros`, { bathrooms: "" });
  if (filters.parkingSpaces) add(`${filters.parkingSpaces}+ vagas`, { parkingSpaces: "" });
  if (filters.minArea) add(`Área mín. ${filters.minArea} m²`, { minArea: "" });
  if (filters.maxArea) add(`Área máx. ${filters.maxArea} m²`, { maxArea: "" });

  if (!chips.length) return null;
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Filtros aplicados">
      {chips.map((chip) => (
        <li key={chip.label}>
          <button
            type="button"
            onClick={() => onChange(chip.changes)}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white py-1 pl-3 pr-2 text-xs font-medium text-ink hover:border-ink/40"
            aria-label={`Remover filtro ${chip.label}`}
          >
            {chip.label} <X size={13} />
          </button>
        </li>
      ))}
    </ul>
  );
}
