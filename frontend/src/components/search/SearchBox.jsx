import { useEffect, useState } from "react";
import { Search } from "lucide-react";

// Busca por texto (código, título, bairro ou cidade), aplicada no Enter.
export function SearchBox({ value, onSearch, className = "" }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);

  return (
    <form
      role="search"
      className={`relative ${className}`}
      onSubmit={(e) => {
        e.preventDefault();
        onSearch(text.trim());
      }}
    >
      <label htmlFor="property-search" className="sr-only">Buscar por código, bairro ou título</label>
      <Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
      <input
        id="property-search"
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Código, bairro ou título"
        className="h-11 w-full rounded border border-line bg-white pl-10 pr-3 text-sm text-ink placeholder:text-muted/70 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
      />
    </form>
  );
}
