import { Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { Button } from "../ui/Button";
import { CheckboxField, TextareaField, TextField } from "../ui/FormFields";
import { useLeadForm } from "../../hooks/useLeadForm";

export function LeadForm({ propertyId, source = "contato", defaultMessage = "", submitLabel = "Enviar mensagem", compact = false }) {
  const { values, errors, status, formError, setField, submit, reset } = useLeadForm({ propertyId, source, defaultMessage });

  if (status === "sent") {
    return (
      <div className="flex flex-col items-center rounded-lg bg-emerald-50 px-5 py-8 text-center" role="status">
        <CheckCircle2 size={32} className="text-success" />
        <p className="mt-3 font-semibold text-ink">Mensagem enviada!</p>
        <p className="mt-1 text-sm text-ink-soft">Recebemos seu contato e retornaremos em breve.</p>
        <button type="button" onClick={reset} className="mt-4 text-sm font-semibold text-brand hover:underline">
          Enviar outra mensagem
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <TextField label="Nome" value={values.name} onChange={setField("name")} error={errors.name} autoComplete="name" required />
      <div className={compact ? "space-y-4" : "grid gap-4 sm:grid-cols-2"}>
        <TextField label="E-mail" type="email" value={values.email} onChange={setField("email")} error={errors.email} autoComplete="email" />
        <TextField label="Telefone / WhatsApp" type="tel" value={values.phone} onChange={setField("phone")} error={errors.phone} autoComplete="tel" placeholder="(21) 90000-0000" />
      </div>
      <TextareaField label="Mensagem" value={values.message} onChange={setField("message")} error={errors.message} rows={compact ? 3 : 5} />

      {/* Honeypot anti-spam: invisível para pessoas. */}
      <div className="hidden" aria-hidden="true">
        <label>
          Site <input type="text" tabIndex={-1} autoComplete="off" value={values.website} onChange={setField("website")} />
        </label>
      </div>

      <CheckboxField
        checked={values.consent}
        onChange={setField("consent")}
        error={errors.consent}
        label={
          <>
            Concordo com o uso dos meus dados para retorno deste contato, conforme a{" "}
            <Link to="/privacidade" className="font-medium text-brand underline-offset-2 hover:underline" target="_blank">
              política de privacidade
            </Link>
            .
          </>
        }
      />

      {formError && <p className="text-sm text-danger" role="alert">{formError}</p>}
      <Button type="submit" loading={status === "sending"} className="w-full">
        {submitLabel}
      </Button>
    </form>
  );
}
