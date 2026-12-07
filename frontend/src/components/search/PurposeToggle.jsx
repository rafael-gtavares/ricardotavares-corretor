import { PURPOSE_OPTIONS } from "../../helpers/propertyLabels";

// Alternância Comprar / Alugar (com opção "Todos" quando allowAll).
export function PurposeToggle({ value = "", onChange, allowAll = true, dark = false }) {
  const options = allowAll ? [{ value: "", label: "Todos" }, ...PURPOSE_OPTIONS] : PURPOSE_OPTIONS;
  return (
    <div className={`inline-flex rounded p-1 ${dark ? "bg-white/10" : "bg-surface-muted"}`} role="radiogroup" aria-label="Finalidade">
      {options.map((o) => {
        const active = value === o.value;
        const tone = dark
          ? active ? "bg-white text-ink" : "text-white/80 hover:text-white"
          : active ? "bg-white text-ink shadow-card" : "text-ink-soft hover:text-ink";
        return (
          <button
            key={o.value || "all"}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={`rounded-sm px-4 py-1.5 text-sm font-semibold transition-colors ${tone}`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
