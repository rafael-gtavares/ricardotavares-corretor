import { useState } from "react";
import { Plus, X } from "lucide-react";
import { FormSection } from "./FormSection";
import { TextareaField } from "../../ui/FormFields";

const SUGGESTIONS = ["Piscina", "Varanda", "Churrasqueira", "Academia", "Portaria 24h", "Elevador", "Área gourmet", "Vista para o mar", "Armários planejados", "Quintal", "Ar-condicionado", "Playground"];

export function AmenitiesSection({ form, errors, set }) {
  const [text, setText] = useState("");
  const list = form.amenities;

  const add = (value) => {
    const v = value.trim();
    if (!v || list.some((a) => a.toLowerCase() === v.toLowerCase()) || list.length >= 40) return;
    set("amenities")([...list, v]);
    setText("");
  };
  const remove = (value) => set("amenities")(list.filter((a) => a !== value));

  return (
    <FormSection title="Diferenciais e informações adicionais">
      <label htmlFor="amenity-input" className="mb-1.5 block text-sm font-medium text-ink">Características e diferenciais</label>
      <div className="flex gap-2">
        <input
          id="amenity-input"
          value={text}
          maxLength={80}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add(text))}
          placeholder="Ex.: Piscina (Enter para adicionar)"
          className="h-11 flex-1 rounded border border-line px-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
        />
        <button type="button" onClick={() => add(text)} className="flex h-11 w-11 items-center justify-center rounded border border-line text-ink hover:border-ink/40" aria-label="Adicionar diferencial">
          <Plus size={18} />
        </button>
      </div>

      {list.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {list.map((a) => (
            <li key={a} className="inline-flex items-center gap-1 rounded-full bg-surface-muted py-1 pl-3 pr-1.5 text-sm text-ink">
              {a}
              <button type="button" onClick={() => remove(a)} className="rounded-full p-0.5 text-muted hover:text-danger" aria-label={`Remover ${a}`}><X size={14} /></button>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {SUGGESTIONS.filter((s) => !list.includes(s)).map((s) => (
          <button key={s} type="button" onClick={() => add(s)} className="rounded-full border border-dashed border-line px-2.5 py-0.5 text-xs text-muted hover:border-ink/40 hover:text-ink">
            + {s}
          </button>
        ))}
      </div>

      <TextareaField
        className="mt-6"
        label="Informações adicionais"
        rows={3}
        value={form.additionalInfo}
        onChange={(e) => set("additionalInfo")(e.target.value)}
        error={errors.additionalInfo}
        maxLength={2000}
        hint="Ex.: documentação, disponibilidade para visitas, condições de pagamento."
      />
    </FormSection>
  );
}
