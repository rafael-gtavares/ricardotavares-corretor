import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { applyFilterChange, cleanFilters, filtersFromSearchParams } from "../helpers/searchFilters";

// Filtros da busca sincronizados com a URL (?purpose=venda&city=...).
export function useSearchFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => filtersFromSearchParams(searchParams), [searchParams]);

  const update = useCallback(
    (changes) => setSearchParams(applyFilterChange(filters, changes), { replace: false }),
    [filters, setSearchParams]
  );

  const reset = useCallback(
    () => setSearchParams(cleanFilters({ purpose: filters.purpose, sort: filters.sort })),
    [filters.purpose, filters.sort, setSearchParams]
  );

  return { filters, update, reset };
}
