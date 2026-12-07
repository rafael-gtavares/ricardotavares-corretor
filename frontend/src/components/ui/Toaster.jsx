import { CheckCircle2, Info, X, XCircle } from "lucide-react";

const ICONS = { success: CheckCircle2, error: XCircle, info: Info };
const COLORS = { success: "text-emerald-400", error: "text-red-400", info: "text-sky-300" };

// Renderizado pelo FeedbackProvider; use o hook useToast() nas telas.
export function Toaster({ toasts, onDismiss }) {
  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] flex flex-col items-end gap-2 sm:inset-x-auto sm:right-6" aria-live="polite">
      {toasts.map((t) => {
        const Icon = ICONS[t.tone];
        return (
          <div key={t.id} className="pointer-events-auto flex w-full max-w-sm animate-slide-up items-start gap-3 rounded-md bg-ink px-4 py-3 text-sm text-white shadow-raised" role={t.tone === "error" ? "alert" : "status"}>
            <Icon size={18} className={`mt-0.5 shrink-0 ${COLORS[t.tone]}`} />
            <p className="flex-1 leading-snug">{t.message}</p>
            <button type="button" onClick={() => onDismiss(t.id)} className="text-white/60 hover:text-white" aria-label="Fechar aviso">
              <X size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
