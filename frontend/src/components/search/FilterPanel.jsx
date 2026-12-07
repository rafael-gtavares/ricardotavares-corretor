import { PurposeToggle } from "./PurposeToggle";
import { CountSelector } from "./CountSelector";
import { RangeInputs } from "./RangeInputs";
import { SelectField } from "../ui/FormFields";
import { useCategories, useLocations } from "../../hooks/useCatalog";

// Painel de filtros da listagem. Cada alteração atualiza a URL e a busca
// é refeita no backend (nenhum filtro é apenas visual).
export function FilterPanel({ filters, onChange, onReset }) {
  const { categories } = useCategories();
  const { locations } = useLocations();
  const neighborhoods = locations.find((l) => l.city === filters.city)?.neighborhoods || [];

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-2 text-sm font-medium text-ink">Finalidade</p>
        <PurposeToggle value={filters.purpose || ""} onChange={(purpose) => onChange({ purpose })} />
      </div>

      <SelectField
        label="Tipo de imóvel"
        value={filters.category || ""}
        onChange={(e) => onChange({ category: e.target.value })}
        placeholder="Todos os tipos"
        options={categories.map((c) => ({ value: c.slug, label: c.name }))}
      />

      <SelectField
        label="Cidade"
        value={filters.city || ""}
        onChange={(e) => onChange({ city: e.target.value, neighborhood: "" })}
        placeholder="Todas as cidades"
        options={locations.map((l) => ({ value: l.city, label: `${l.city} (${l.count})` }))}
      />

      <SelectField
        label="Bairro"
        value={filters.neighborhood || ""}
        onChange={(e) => onChange({ neighborhood: e.target.value })}
        placeholder={filters.city ? "Todos os bairros" : "Selecione a cidade"}
        disabled={!filters.city}
        options={neighborhoods.map((n) => ({ value: n.name, label: `${n.name} (${n.count})` }))}
      />

      <RangeInputs
        label="Preço"
        unit="R$"
        min={filters.minPrice || ""}
        max={filters.maxPrice || ""}
        onApply={({ min, max }) => onChange({ minPrice: min, maxPrice: max })}
      />

      <CountSelector label="Quartos" value={filters.bedrooms || ""} onChange={(bedrooms) => onChange({ bedrooms })} />
      <CountSelector label="Banheiros" value={filters.bathrooms || ""} onChange={(bathrooms) => onChange({ bathrooms })} />
      <CountSelector label="Vagas de garagem" value={filters.parkingSpaces || ""} onChange={(parkingSpaces) => onChange({ parkingSpaces })} />

      <RangeInputs
        label="Área"
        unit="m²"
        min={filters.minArea || ""}
        max={filters.maxArea || ""}
        onApply={({ min, max }) => onChange({ minArea: min, maxArea: max })}
      />

      <button type="button" onClick={onReset} className="text-sm font-semibold text-brand hover:underline">
        Limpar filtros
      </button>
    </div>
  );
}
