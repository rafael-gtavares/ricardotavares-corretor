import { http, unwrap } from "./httpClient";

export const categoryApi = {
  listActive: () => http.get("/categories").then(unwrap),
};

export const adminCategoryApi = {
  list: () => http.get("/admin/categories").then(unwrap),
  create: (payload) => http.post("/admin/categories", payload).then(unwrap),
  update: (id, payload) => http.put(`/admin/categories/${id}`, payload).then(unwrap),
};
