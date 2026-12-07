import { useAsync } from "./useAsync";
import { adminCategoryApi } from "../api/categoryApi";

// Todas as categorias (inclusive desativadas), com contagem de imóveis.
export function useAdminCategories() {
  const { data, loading, error, reload } = useAsync(adminCategoryApi.list, []);
  return { categories: data || [], loading, error, reload };
}
