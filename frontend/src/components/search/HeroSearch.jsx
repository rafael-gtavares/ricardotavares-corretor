import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { PurposeToggle } from "./PurposeToggle";
import { Button } from "../ui/Button";
import { useCategories, useLocations } from "../../hooks/useCatalog";
import { cleanFilters } from "../../helpers/searchFilters";

const selectClass =
  "h-12 w-full rounded border border-line bg-white px-3 text-sm text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";

// Busca principal da home: envia para /imoveis com os filtros na URL.
export function HeroSearch() {
  const navigate = useNavigate();
  const { categories } = useCategories();
  const { locations } = useLocations();
  const [form, setForm] = useState({ purpose: "venda", category: "", city: "", bedrooms: "" });
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    navigate(`/imoveis?${new URLSearchParams(cleanFilters(form))}`);
  };

  return (
    <form onSubmit={submit} className="w-full rounded-lg bg-white p-4 shadow-raised sm:p-5" role="search" aria-label="Buscar imóveis">
      <PurposeToggle value={form.purpose} onChange={(purpose) => setForm((f) => ({ ...f, purpose }))} allowAll={false} />
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_0.8fr_auto]">
        <label className="sr-only" htmlFor="hero-category">Tipo de imóvel</label>
        <select id="hero-category" className={selectClass} value={form.category} onChange={set("category")}>
          <option value="">Todos os tipos</option>
          {categories.map((c) => <option key={c._id} value={c.slug}>{c.name}</option>)}
        </select>

        <label className="sr-only" htmlFor="hero-city">Cidade</label>
        <select id="hero-city" className={selectClass} value={form.city} onChange={set("city")}>
          <option value="">Todas as cidades</option>
          {locations.map((l) => <option key={l.city} value={l.city}>{l.city}</option>)}
        </select>

        <label className="sr-only" htmlFor="hero-bedrooms">Quartos</label>
        <select id="hero-bedrooms" className={selectClass} value={form.bedrooms} onChange={set("bedrooms")}>
          <option value="">Quartos</option>
          {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}+ quartos</option>)}
        </select>

        <Button type="submit" size="lg" className="sm:col-span-2 lg:col-span-1">
          <Search size={18} /> Buscar
        </Button>
      </div>
    </form>
  );
}
