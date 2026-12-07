import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Star, Trash2 } from "lucide-react";
import { usePropertyImages } from "../../hooks/usePropertyImages";
import { PropertyImage } from "../property/PropertyImage";
import { Badge } from "../ui/Badge";

export function ImageManager({ propertyId, initialImages }) {
  const { images, progress, busy, upload, remove, setCover, move } = usePropertyImages(propertyId, initialImages);
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const iconBtn = "rounded bg-white/95 p-1.5 text-ink shadow-card hover:bg-white disabled:opacity-40";

  return (
    <div>
      <div
        onDragOver={(e) => (e.preventDefault(), setDragging(true))}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          upload(e.dataTransfer.files);
        }}
        className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-8 text-center transition-colors ${dragging ? "border-brand bg-brand-light/40" : "border-line"}`}
      >
        <ImagePlus size={28} strokeWidth={1.5} className="text-muted" />
        <p className="mt-2 text-sm text-ink">Arraste as fotos aqui ou</p>
        <button type="button" onClick={() => inputRef.current?.click()} disabled={busy} className="mt-1 text-sm font-semibold text-brand hover:underline disabled:opacity-50">
          selecione no computador
        </button>
        <p className="mt-1 text-xs text-muted">JPG, PNG ou WebP · até 8 MB cada · otimizadas automaticamente</p>
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => (upload(e.target.files), (e.target.value = ""))} />
        {progress !== null && (
          <div className="mt-4 w-full max-w-xs">
            <div className="h-1.5 overflow-hidden rounded-full bg-surface-muted">
              <div className="h-full bg-brand transition-all" style={{ width: `${progress}%` }} />
            </div>
            <p className="mt-1 text-xs text-muted">{progress < 100 ? `Enviando ${progress}%` : "Processando imagens..."}</p>
          </div>
        )}
      </div>

      {images.length > 0 && (
        <ul className={`mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 ${busy ? "pointer-events-none opacity-70" : ""}`}>
          {images.map((img, i) => (
            <li key={img._id} className="group relative overflow-hidden rounded-lg border border-line">
              <PropertyImage src={img.thumbUrl} alt={`Foto ${i + 1}`} className="aspect-[4/3] w-full" />
              <div className="absolute left-2 top-2 flex gap-1">
                <Badge tone="dark">{i + 1}</Badge>
                {img.isCover && <Badge tone="sand">Capa</Badge>}
              </div>
              <div className="absolute inset-x-2 bottom-2 flex justify-between gap-1">
                <div className="flex gap-1">
                  <button type="button" className={iconBtn} onClick={() => move(i, -1)} disabled={i === 0} aria-label="Mover para a esquerda"><ArrowLeft size={15} /></button>
                  <button type="button" className={iconBtn} onClick={() => move(i, 1)} disabled={i === images.length - 1} aria-label="Mover para a direita"><ArrowRight size={15} /></button>
                </div>
                <div className="flex gap-1">
                  {!img.isCover && <button type="button" className={iconBtn} onClick={() => setCover(img)} aria-label="Definir como capa" title="Definir como capa"><Star size={15} /></button>}
                  <button type="button" className={`${iconBtn} hover:!text-danger`} onClick={() => remove(img)} aria-label="Remover foto" title="Remover"><Trash2 size={15} /></button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
