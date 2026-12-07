import { useAsync } from "./useAsync";
import { categoryApi } from "../api/categoryApi";
import { propertyApi } from "../api/propertyApi";

// Cache simples em memória: categorias e localidades mudam pouco e são usadas
// em vários lugares (busca da home, filtros, rodapé).
const cache = new Map();
function cached(key, loader) {
  if (!cache.has(key)) {
    cache.set(
      key,
      loader().catch((err) => {
        cache.delete(key);
        throw err;
      })
    );
  }
  return cache.get(key);
}

export function useCategories() {
  const { data, loading, error } = useAsync(() => cached("categories", categoryApi.listActive), []);
  return { categories: data || [], loading, error };
}

export function useLocations() {
  const { data, loading, error } = useAsync(() => cached("locations", propertyApi.locations), []);
  return { locations: data || [], loading, error };
}
