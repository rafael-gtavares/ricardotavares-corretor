import { useCallback, useEffect, useRef, useState } from "react";

// Executa uma função assíncrona quando as dependências mudam.
// Ignora respostas de execuções anteriores (evita condição de corrida) e
// cancela requisições axios via AbortSignal.
export function useAsync(fn, deps = [], { enabled = true } = {}) {
  const [state, setState] = useState({ data: null, error: null, loading: enabled });
  const runId = useRef(0);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!enabled) return undefined;
    const id = ++runId.current;
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));

    Promise.resolve(fn(controller.signal))
      .then((data) => id === runId.current && setState({ data, error: null, loading: false }))
      .catch((error) => {
        if (controller.signal.aborted || error?.name === "CanceledError") return;
        if (id === runId.current) setState((s) => ({ ...s, error, loading: false }));
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, enabled, reloadKey]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);
  const setData = useCallback((updater) => setState((s) => ({ ...s, data: typeof updater === "function" ? updater(s.data) : updater })), []);

  return { ...state, reload, setData };
}
