import { Bath, BedDouble, Car, Maximize } from "lucide-react";
import { formatArea, plural } from "../../helpers/formatters";

// Linha de características: quartos · banheiros · vagas · área.
export function PropertySpecs({ features = {}, area, size = "sm", className = "" }) {
  const items = [
    features.bedrooms ? { icon: BedDouble, label: plural(features.bedrooms, "quarto", "quartos") } : null,
    features.bathrooms ? { icon: Bath, label: plural(features.bathrooms, "banheiro", "banheiros") } : null,
    features.parkingSpaces ? { icon: Car, label: plural(features.parkingSpaces, "vaga", "vagas") } : null,
    area ? { icon: Maximize, label: formatArea(area) } : null,
  ].filter(Boolean);

  if (!items.length) return null;
  const text = size === "lg" ? "text-sm" : "text-[13px]";
  return (
    <ul className={`flex flex-wrap items-center gap-x-4 gap-y-1.5 text-ink-soft ${text} ${className}`}>
      {items.map(({ icon: Icon, label }) => (
        <li key={label} className="flex items-center gap-1.5">
          <Icon size={size === "lg" ? 18 : 15} strokeWidth={1.75} className="text-muted" aria-hidden="true" />
          {label}
        </li>
      ))}
    </ul>
  );
}
