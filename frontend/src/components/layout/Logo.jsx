import { Link } from "react-router-dom";

// Wordmark: nome do corretor + descritor discreto.
export function Logo({ light = false, to = "/" }) {
  return (
    <Link to={to} className="inline-flex flex-col leading-none" aria-label="Ricardo Tavares — página inicial">
      <span className={`whitespace-nowrap text-xl font-extrabold tracking-tight ${light ? "text-white" : "text-ink"}`}>Ricardo Tavares</span>
      <span className={`mt-1 whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.24em] ${light ? "text-white/70" : "text-sand"}`}>Corretor de imóveis</span>
    </Link>
  );
}
