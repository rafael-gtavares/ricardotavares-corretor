import { useState } from "react";
import { Table2, BarChart3 } from "lucide-react";

// Moldura dos gráficos com alternância para visualização em tabela (acessibilidade).
// table: { columns: [label...], rows: [[...], ...] }
export function ChartCard({ title, description, table, children, className = "" }) {
  const [showTable, setShowTable] = useState(false);
  return (
    <section className={`rounded-lg border border-line bg-white ${className}`}>
      <div className="flex items-start justify-between gap-3 px-5 pt-4">
        <div>
          <h2 className="text-sm font-semibold">{title}</h2>
          {description && <p className="mt-0.5 text-xs text-muted">{description}</p>}
        </div>
        {table && (
          <button
            type="button"
            onClick={() => setShowTable((v) => !v)}
            className="rounded p-1.5 text-muted hover:bg-surface-muted hover:text-ink"
            aria-label={showTable ? "Ver gráfico" : "Ver tabela"}
            title={showTable ? "Ver gráfico" : "Ver tabela"}
          >
            {showTable ? <BarChart3 size={16} /> : <Table2 size={16} />}
          </button>
        )}
      </div>
      <div className="p-5 pt-3">
        {showTable ? (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs text-muted">
                {table.columns.map((c, i) => <th key={c} className={`py-2 font-medium ${i ? "text-right" : ""}`}>{c}</th>)}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row) => (
                <tr key={row[0]} className="border-b border-line last:border-0">
                  {row.map((cell, i) => <td key={i} className={`tabular py-2 ${i ? "text-right font-medium text-ink" : "text-ink-soft"}`}>{cell}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          children
        )}
      </div>
    </section>
  );
}
