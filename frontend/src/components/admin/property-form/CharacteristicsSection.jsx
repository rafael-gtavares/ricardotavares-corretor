import { FormSection } from "./FormSection";
import { SelectField, TextField } from "../../ui/FormFields";
import { FIELD_META, FIELD_PROFILES } from "../../../helpers/categoryFields";

function DynamicField({ group, field, value, error, set, required }) {
  const meta = FIELD_META[field];
  const path = `${group}.${field}`;
  if (meta.type === "boolean") {
    return (
      <SelectField
        label={meta.label}
        value={value ?? ""}
        onChange={(e) => set(path)(e.target.value)}
        error={error}
        placeholder="Não informado"
        options={[{ value: "true", label: "Sim" }, { value: "false", label: "Não" }]}
      />
    );
  }
  return (
    <TextField
      label={meta.label}
      inputMode={meta.type === "count" || meta.type === "integer" ? "numeric" : "decimal"}
      suffix={meta.unit}
      value={value ?? ""}
      onChange={(e) => set(path)(e.target.value)}
      error={error}
      required={required}
    />
  );
}

// Campos exibidos conforme o perfil da categoria selecionada.
export function CharacteristicsSection({ form, errors, set, profileKey }) {
  const profile = FIELD_PROFILES[profileKey];
  return (
    <FormSection title="Características" description={profile ? `Campos aplicáveis a: ${profile.label}` : undefined}>
      {!profile ? (
        <p className="text-sm text-muted">Selecione a categoria para ver os campos aplicáveis.</p>
      ) : (
        <div className="space-y-6">
          {[
            ["features", "Medidas e cômodos"],
            ["details", "Informações específicas"],
          ].map(([group, title]) => (
            <div key={group}>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">{title}</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {profile[group].map((field) => (
                  <DynamicField
                    key={field}
                    group={group}
                    field={field}
                    value={form[group][field]}
                    error={errors[`${group}.${field}`]}
                    set={set}
                    required={profile.required.includes(field)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </FormSection>
  );
}
