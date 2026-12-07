import { Link } from "react-router-dom";

// Indicador numérico do dashboard. O número é o protagonista; a cor só marca o tipo.
export function StatCard({ label, value, hint, to, icon: Icon }) {
  const content = (
    <>
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">{label}</p>
        {Icon && <Icon size={18} strokeWidth={1.75} className="text-muted" aria-hidden="true" />}
      </div>
      <p className="tabular mt-2 text-3xl font-bold text-ink">{value ?? "—"}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </>
  );
  const cls = "block rounded-lg border border-line bg-white p-5";
  return to ? <Link to={to} className={`${cls} transition-colors hover:border-ink/30`}>{content}</Link> : <div className={cls}>{content}</div>;
}
