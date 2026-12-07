import { useState } from "react";
import { Home } from "lucide-react";
import { resolveImageUrl } from "../../helpers/imageUrl";

// Imagem de imóvel com lazy loading e fallback quando não há foto.
export function PropertyImage({ src, alt, className = "", eager = false, sizes, srcSet }) {
  const [failed, setFailed] = useState(false);
  const url = resolveImageUrl(src);
  if (!url || failed) {
    return (
      <div className={`flex items-center justify-center bg-surface-muted text-muted ${className}`} role="img" aria-label="Imóvel sem foto">
        <Home size={32} strokeWidth={1.25} />
      </div>
    );
  }
  return (
    <img
      src={url}
      srcSet={srcSet}
      sizes={sizes}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      fetchpriority={eager ? "high" : undefined}
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
