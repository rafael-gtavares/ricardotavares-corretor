import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useAsync } from "./useAsync";

// Listagens administrativas paginadas com filtros na URL.
// loader(params, signal) → { items, meta }
export function useUrlListQuery(loader, keys) {
  const [searchParams, setSearchParams] = useSearchParams();
  const params = useMemo(() => {
    const out = {};
    for (const key of [...keys, "page"]) {
      const value = searchParams.get(key);
      if (value) out[key] = value;
    }
    return out;
  }, [searchParams, keys]);

  const result = useAsync((signal) => loader(params, signal), [JSON.stringify(params)]);

  const update = useCallback(
    (changes) => {
      const next = { ...params, ...changes };
      if (!("page" in changes)) delete next.page;
      setSearchParams(Object.fromEntries(Object.entries(next).filter(([, v]) => v !== "" && v != null).map(([k, v]) => [k, String(v)])));
    },
    [params, setSearchParams]
  );

  return { ...result, params, update };
}
