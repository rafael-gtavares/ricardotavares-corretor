// Seletor "Qualquer / 1+ / 2+ / 3+ / 4+" para quartos, banheiros e vagas.
export function CountSelector({ label, value = "", onChange, max = 4 }) {
  const options = ["", ...Array.from({ length: max }, (_, i) => String(i + 1))];
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-ink">{label}</legend>
      <div className="flex gap-1.5">
        {options.map((o) => {
          const active = value === o;
          return (
            <button
              key={o || "any"}
              type="button"
              onClick={() => onChange(o)}
              aria-pressed={active}
              className={`h-9 flex-1 rounded border text-sm font-medium transition-colors ${
                active ? "border-ink bg-ink text-white" : "border-line bg-white text-ink-soft hover:border-ink/40"
              }`}
            >
              {o ? `${o}+` : "Todos"}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
