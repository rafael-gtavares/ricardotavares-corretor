import { Check, Link2, Share2 } from "lucide-react";
import { useState } from "react";
import { WhatsAppIcon } from "../ui/WhatsAppIcon";
import { useToast } from "../../context/FeedbackContext";

// Compartilhar por link: Web Share API (celular), WhatsApp e copiar link.
export function ShareButtons({ url, title }) {
  const [copied, setCopied] = useState(false);
  const toast = useToast();
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link copiado.");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Não foi possível copiar o link.");
    }
  };

  const share = () => navigator.share({ title, url }).catch(() => {});
  const btn = "inline-flex h-9 items-center gap-1.5 rounded border border-line px-3 text-sm font-medium text-ink transition-colors hover:border-ink/40";

  return (
    <div className="flex flex-wrap items-center gap-2">
      {canShare && (
        <button type="button" onClick={share} className={btn}>
          <Share2 size={15} /> Compartilhar
        </button>
      )}
      <a className={btn} href={`https://wa.me/?text=${encodeURIComponent(`${title}\n${url}`)}`} target="_blank" rel="noopener noreferrer">
        <WhatsAppIcon size={15} /> Enviar
      </a>
      <button type="button" onClick={copy} className={btn}>
        {copied ? <Check size={15} /> : <Link2 size={15} />} {copied ? "Copiado" : "Copiar link"}
      </button>
    </div>
  );
}
