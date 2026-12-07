import { useMemo, useState } from "react";
import { EMPTY_FORM, toFormState, toPayload, validateForm } from "../helpers/propertyForm";

// Estado e regras do formulário de imóvel (criação e edição).
// onSubmit(payload) deve chamar a API; erros por campo do backend são exibidos.
export function usePropertyForm({ initial, categories, onSubmit }) {
  const [form, setForm] = useState(() => (initial ? toFormState(initial) : EMPTY_FORM));
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  const profileKey = useMemo(() => categories.find((c) => c._id === form.category)?.fieldProfile, [categories, form.category]);

  const clearError = (key) => setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e));

  // set("title")(value) ou set("address.city")(value)
  const set = (path) => (value) => {
    const [group, field] = path.split(".");
    setForm((f) => (field ? { ...f, [group]: { ...f[group], [field]: value } } : { ...f, [group]: value }));
    clearError(path);
  };

  async function submit(e) {
    e?.preventDefault();
    setFormError(null);
    const localErrors = validateForm(form, profileKey);
    setErrors(localErrors);
    if (Object.keys(localErrors).length) {
      setFormError("Revise os campos destacados.");
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit(toPayload(form, profileKey));
    } catch (err) {
      setErrors(Object.fromEntries((err.details || []).map((d) => [d.field, d.message])));
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return { form, errors, set, submit, submitting, formError, profileKey };
}
