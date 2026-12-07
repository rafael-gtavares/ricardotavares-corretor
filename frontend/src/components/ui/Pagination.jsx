import { ChevronLeft, ChevronRight } from "lucide-react";

// Páginas visíveis: primeira, última, atual ±1 e reticências.
function pageList(page, total) {
  const pages = new Set([1, total, page - 1, page, page + 1].filter((p) => p >= 1 && p <= total));
  const sorted = [...pages].sort((a, b) => a - b);
  const out = [];
  sorted.forEach((p, i) => {
    if (i && p - sorted[i - 1] > 1) out.push("…");
    out.push(p);
  });
  return out;
}

export function Pagination({ page, totalPages, onChange }) {
  if (!totalPages || totalPages <= 1) return null;
  const btn = "inline-flex h-10 min-w-10 items-center justify-center rounded px-3 text-sm font-medium transition-colors";
  return (
    <nav className="flex items-center justify-center gap-1" aria-label="Paginação">
      <button type="button" className={`${btn} text-ink hover:bg-surface-muted disabled:opacity-40`} onClick={() => onChange(page - 1)} disabled={page <= 1} aria-label="Página anterior">
        <ChevronLeft size={18} />
      </button>
      {pageList(page, totalPages).map((p, i) =>
        p === "…" ? (
          <span key={`gap-${i}`} className="px-1 text-muted">…</span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            aria-current={p === page ? "page" : undefined}
            className={`${btn} ${p === page ? "bg-ink text-white" : "text-ink hover:bg-surface-muted"}`}
          >
            {p}
          </button>
        )
      )}
      <button type="button" className={`${btn} text-ink hover:bg-surface-muted disabled:opacity-40`} onClick={() => onChange(page + 1)} disabled={page >= totalPages} aria-label="Próxima página">
        <ChevronRight size={18} />
      </button>
    </nav>
  );
}
