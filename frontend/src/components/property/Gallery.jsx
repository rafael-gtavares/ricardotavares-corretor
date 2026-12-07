import { useState } from "react";
import { Images } from "lucide-react";
import { PropertyImage } from "./PropertyImage";
import { Lightbox } from "./Lightbox";

// Galeria: foto principal + até 4 miniaturas; clique abre o Lightbox.
export function Gallery({ images = [], title }) {
  const [openIndex, setOpenIndex] = useState(null);

  if (!images.length) {
    return <PropertyImage src={null} alt={title} className="aspect-[16/9] w-full rounded-lg" />;
  }

  const [main, ...rest] = images;
  const thumbs = rest.slice(0, 4);
  const hidden = images.length - 1 - thumbs.length;

  return (
    <>
      <div className={`grid gap-2 ${thumbs.length ? "md:grid-cols-4 md:grid-rows-2" : ""} md:h-[460px]`}>
        <button
          type="button"
          onClick={() => setOpenIndex(0)}
          className={`group relative overflow-hidden rounded-lg ${thumbs.length ? "md:col-span-2 md:row-span-2" : ""} aspect-[4/3] md:aspect-auto`}
          aria-label="Ampliar foto principal"
        >
          <PropertyImage src={main.url} alt={title} eager className="h-full w-full transition-transform duration-500 group-hover:scale-[1.02]" />
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded bg-ink/80 px-2.5 py-1 text-xs font-semibold text-white md:hidden">
            <Images size={14} /> {images.length} fotos
          </span>
        </button>
        {thumbs.map((img, i) => (
          <button
            key={img._id}
            type="button"
            onClick={() => setOpenIndex(i + 1)}
            className="group relative hidden overflow-hidden rounded-lg md:block"
            aria-label={`Ampliar foto ${i + 2}`}
          >
            <PropertyImage src={img.thumbUrl || img.url} alt="" className="h-full w-full transition-transform duration-500 group-hover:scale-[1.04]" />
            {i === thumbs.length - 1 && hidden > 0 && (
              <span className="absolute inset-0 flex items-center justify-center bg-ink/55 text-sm font-semibold text-white">
                +{hidden} fotos
              </span>
            )}
          </button>
        ))}
      </div>
      {openIndex !== null && (
        <Lightbox images={images} index={openIndex} onIndexChange={setOpenIndex} onClose={() => setOpenIndex(null)} title={title} />
      )}
    </>
  );
}
