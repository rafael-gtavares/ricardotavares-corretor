import { Button } from "../../ui/Button";
import { BasicInfoSection } from "./BasicInfoSection";
import { AddressSection } from "./AddressSection";
import { CharacteristicsSection } from "./CharacteristicsSection";
import { AmenitiesSection } from "./AmenitiesSection";
import { usePropertyForm } from "../../../hooks/usePropertyForm";

export function PropertyForm({ initial, categories, onSubmit, submitLabel = "Salvar", onCancel }) {
  const { form, errors, set, submit, submitting, formError, profileKey } = usePropertyForm({ initial, categories, onSubmit });
  const sectionProps = { form, errors, set };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <BasicInfoSection {...sectionProps} categories={categories} />
      <AddressSection {...sectionProps} />
      <CharacteristicsSection {...sectionProps} profileKey={profileKey} />
      <AmenitiesSection {...sectionProps} />

      <div className="sticky bottom-0 -mx-4 flex flex-col-reverse gap-3 border-t border-line bg-white/95 px-4 py-4 backdrop-blur sm:mx-0 sm:flex-row sm:items-center sm:justify-end sm:rounded-lg sm:border">
        {formError && <p className="text-sm text-danger sm:mr-auto" role="alert">{formError}</p>}
        {onCancel && <Button variant="outline" onClick={onCancel}>Cancelar</Button>}
        <Button type="submit" loading={submitting}>{submitLabel}</Button>
      </div>
    </form>
  );
}
