import { Outlet, useLocation } from "react-router-dom";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { WhatsAppFloat } from "./WhatsAppFloat";

export function PublicLayout() {
  const { pathname } = useLocation();
  // A página de imóvel tem CTA de WhatsApp próprio (com a mensagem do imóvel).
  const isPropertyPage = /^\/imoveis\/[^/]+/.test(pathname);
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-white focus:px-4 focus:py-2">
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      {!isPropertyPage && <WhatsAppFloat />}
    </div>
  );
}
