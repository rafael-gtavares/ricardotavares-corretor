export function EmptyState({ icon: Icon, title, description, action, className = "" }) {
  return (
    <div className={`flex flex-col items-center justify-center rounded-lg border border-dashed border-line px-6 py-14 text-center ${className}`}>
      {Icon && <Icon size={32} strokeWidth={1.5} className="mb-3 text-muted" />}
      <h3 className="text-base font-semibold">{title}</h3>
      {description && <p className="mt-1 max-w-md text-sm text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <div className="rounded-lg border border-danger/20 bg-red-50 px-5 py-4 text-sm text-danger" role="alert">
      <p className="font-medium">{error?.message || "Não foi possível carregar as informações."}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="mt-2 font-semibold underline underline-offset-2">
          Tentar novamente
        </button>
      )}
    </div>
  );
}
