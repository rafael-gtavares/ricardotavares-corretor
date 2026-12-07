import { useEffect, useState } from "react";

// Par "mínimo / máximo" aplicado ao sair do campo ou com Enter
// (evita uma consulta a cada tecla digitada).
export function RangeInputs({ label, min = "", max = "", onApply, unit, step = 1 }) {
  const [local, setLocal] = useState({ min, max });
  useEffect(() => setLocal({ min, max }), [min, max]);

  const commit = () => {
    if (local.min !== min || local.max !== max) onApply(local);
  };
  const input =
    "h-10 w-full rounded border border-line bg-white px-3 text-sm text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";
  const handle = (key) => ({
    value: local[key],
    onChange: (e) => setLocal((l) => ({ ...l, [key]: e.target.value.replace(/[^\d]/g, "") })),
    onBlur: commit,
    onKeyDown: (e) => e.key === "Enter" && (e.preventDefault(), commit()),
  });

  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-ink">
        {label} {unit && <span className="font-normal text-muted">({unit})</span>}
      </legend>
      <div className="grid grid-cols-2 gap-2">
        <input type="text" inputMode="numeric" step={step} placeholder="Mínimo" aria-label={`${label} mínimo`} className={input} {...handle("min")} />
        <input type="text" inputMode="numeric" step={step} placeholder="Máximo" aria-label={`${label} máximo`} className={input} {...handle("max")} />
      </div>
    </fieldset>
  );
}
