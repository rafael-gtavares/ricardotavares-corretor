import { WhatsAppIcon } from "../ui/WhatsAppIcon";
import { site } from "../../config/site";
import { buildWhatsAppLink, GENERAL_WHATSAPP_MESSAGE } from "../../helpers/whatsapp";

// Botão flutuante. Páginas de imóvel passam uma mensagem com código e título.
export function WhatsAppFloat({ message = GENERAL_WHATSAPP_MESSAGE }) {
  const href = buildWhatsAppLink(site.whatsapp, message);
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Conversar no WhatsApp"
      className="fixed bottom-5 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[#1f8f4e] text-white shadow-raised transition-transform duration-200 hover:scale-105 sm:bottom-6 sm:right-6"
    >
      <WhatsAppIcon size={28} />
    </a>
  );
}
