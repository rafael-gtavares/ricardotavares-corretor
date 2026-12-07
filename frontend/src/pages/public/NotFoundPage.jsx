import { Compass } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { usePageMeta } from "../../hooks/usePageMeta";

export default function NotFoundPage({ message = "A página que você procura não existe ou mudou de endereço." }) {
  usePageMeta({ title: "Página não encontrada", noindex: true });
  return (
    <div className="container flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <Compass size={40} strokeWidth={1.25} className="text-sand" />
      <p className="mt-4 text-sm font-semibold uppercase tracking-widest text-muted">Erro 404</p>
      <h1 className="mt-2 text-3xl">Página não encontrada</h1>
      <p className="mt-3 max-w-md text-muted">{message}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button to="/imoveis">Ver imóveis</Button>
        <Button to="/" variant="outline">Ir para o início</Button>
      </div>
    </div>
  );
}
