import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Volta ao topo ao trocar de página (mas não ao mudar só a query da busca).
export function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
}
