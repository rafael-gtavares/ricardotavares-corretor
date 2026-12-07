import { useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { resolveImageUrl } from "../../helpers/imageUrl";

// Visualização em tela cheia: setas do teclado, Esc e deslize no celular.
export function Lightbox({ images, index, onIndexChange, onClose, title }) {
  const total = images.length;
  const go = useCallback((delta) => onIndexChange((index + delta + total) % total), [index, total, onIndexChange]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [go, onClose]);

  const touchX = useRef(null);
  const image = images[index];

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex animate-fade-in flex-col bg-black/95"
      role="dialog"
      aria-modal="true"
      aria-label={`Fotos: ${title}`}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      <div className="flex items-center justify-between px-4 py-3 text-sm text-white/80">
        <span className="tabular">{index + 1} / {total}</span>
        <button type="button" onClick={onClose} className="rounded p-2 hover:bg-white/10" aria-label="Fechar galeria" autoFocus>
          <X size={22} />
        </button>
      </div>
      <div className="relative flex flex-1 items-center justify-center px-2 pb-6 sm:px-16">
        <img src={resolveImageUrl(image.url)} alt={`${title} — foto ${index + 1}`} className="max-h-full max-w-full object-contain" />
        {total > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} className="absolute left-2 rounded-full bg-white/10 p-3 text-white hover:bg-white/20 sm:left-4" aria-label="Foto anterior">
              <ChevronLeft size={22} />
            </button>
            <button type="button" onClick={() => go(1)} className="absolute right-2 rounded-full bg-white/10 p-3 text-white hover:bg-white/20 sm:right-4" aria-label="Próxima foto">
              <ChevronRight size={22} />
            </button>
          </>
        )}
      </div>
    </div>,
    document.body
  );
}
