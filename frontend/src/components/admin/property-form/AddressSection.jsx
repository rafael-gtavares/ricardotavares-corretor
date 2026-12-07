import { FormSection } from "./FormSection";
import { CheckboxField, TextField } from "../../ui/FormFields";

export function AddressSection({ form, errors, set }) {
  const a = form.address;
  const field = (name, label, props = {}) => (
    <TextField label={label} value={a[name]} onChange={(e) => set(`address.${name}`)(e.target.value)} error={errors[`address.${name}`]} {...props} />
  );
  return (
    <FormSection title="Localização" description="Rua e número só aparecem no site se você autorizar abaixo.">
      <div className="grid gap-4 sm:grid-cols-6">
        {field("zipCode", "CEP", { className: "sm:col-span-2", placeholder: "00000-000", inputMode: "numeric" })}
        {field("street", "Logradouro", { className: "sm:col-span-4" })}
        {field("number", "Número", { className: "sm:col-span-2" })}
        {field("complement", "Complemento", { className: "sm:col-span-4" })}
        {field("neighborhood", "Bairro", { className: "sm:col-span-2", required: true })}
        {field("city", "Cidade", { className: "sm:col-span-3", required: true })}
        {field("state", "UF", { className: "sm:col-span-1", maxLength: 2, required: true })}
        <CheckboxField
          className="sm:col-span-6"
          label="Exibir endereço exato (rua e número) na página pública"
          checked={a.showExactAddress}
          onChange={(e) => set("address.showExactAddress")(e.target.checked)}
        />
      </div>
    </FormSection>
  );
}
