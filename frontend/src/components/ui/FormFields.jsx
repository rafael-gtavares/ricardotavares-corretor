import { forwardRef, useId } from "react";

const control =
  "block w-full rounded border bg-white px-3 text-sm text-ink placeholder:text-muted/70 transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:bg-surface-muted";

function Field({ id, label, error, hint, required, className = "", children }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
          {label}
          {required && <span className="ml-0.5 text-danger" aria-hidden="true">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-xs text-danger" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1 text-xs text-muted">{hint}</p>
      )}
    </div>
  );
}

const border = (error) => (error ? "border-danger" : "border-line");

export const TextField = forwardRef(function TextField({ label, error, hint, className, suffix, ...props }, ref) {
  const id = useId();
  return (
    <Field id={id} label={label} error={error} hint={hint} required={props.required} className={className}>
      <div className="relative">
        <input
          ref={ref}
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`${control} h-11 ${border(error)} ${suffix ? "pr-14" : ""}`}
          {...props}
        />
        {suffix && <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-muted">{suffix}</span>}
      </div>
    </Field>
  );
});

export function TextareaField({ label, error, hint, className, rows = 4, ...props }) {
  const id = useId();
  return (
    <Field id={id} label={label} error={error} hint={hint} required={props.required} className={className}>
      <textarea
        id={id}
        rows={rows}
        aria-invalid={Boolean(error)}
        className={`${control} py-2.5 ${border(error)}`}
        {...props}
      />
    </Field>
  );
}

// options: [{ value, label }]
export function SelectField({ label, error, hint, className, options = [], placeholder, ...props }) {
  const id = useId();
  return (
    <Field id={id} label={label} error={error} hint={hint} required={props.required} className={className}>
      <select id={id} aria-invalid={Boolean(error)} className={`${control} h-11 pr-8 ${border(error)}`} {...props}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function CheckboxField({ label, error, className = "", ...props }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-2.5 text-sm text-ink-soft">
        <input id={id} type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 rounded-sm border-line text-brand focus:ring-brand" {...props} />
        <span>{label}</span>
      </label>
      {error && <p className="mt-1 text-xs text-danger" role="alert">{error}</p>}
    </div>
  );
}
