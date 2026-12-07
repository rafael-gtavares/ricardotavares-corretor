import { useState } from "react";
import { leadApi } from "../api/leadApi";

const INITIAL = { name: "", email: "", phone: "", message: "", consent: false, website: "" };

// Estado, validação básica e envio do formulário de interesse.
// A validação definitiva é do backend; erros por campo voltam em `details`.
export function useLeadForm({ propertyId, source, defaultMessage = "" }) {
  const [values, setValues] = useState({ ...INITIAL, message: defaultMessage });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | sent
  const [formError, setFormError] = useState(null);

  const setField = (field) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setValues((v) => ({ ...v, [field]: value }));
    setErrors((errs) => ({ ...errs, [field]: undefined }));
  };

  function validate() {
    const errs = {};
    if (values.name.trim().length < 2) errs.name = "Informe seu nome.";
    if (!values.email.trim() && !values.phone.trim()) errs.email = "Informe um e-mail ou um telefone.";
    if (!values.consent) errs.consent = "É necessário concordar para enviarmos uma resposta.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function submit(e) {
    e.preventDefault();
    setFormError(null);
    if (!validate()) return;
    setStatus("sending");
    try {
      await leadApi.create({ ...values, source, ...(propertyId ? { propertyId } : {}) });
      setStatus("sent");
      setValues({ ...INITIAL, message: defaultMessage });
    } catch (err) {
      const fieldErrors = Object.fromEntries((err.details || []).map((d) => [d.field, d.message]));
      setErrors(fieldErrors);
      setFormError(err.message);
      setStatus("idle");
    }
  }

  return { values, errors, status, formError, setField, submit, reset: () => setStatus("idle") };
}
