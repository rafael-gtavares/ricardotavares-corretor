import { http, unwrap, unwrapPage } from "./httpClient";

// ─── Público ─────────────────────────────────────────────────
export const propertyApi = {
  search: (params, signal) => http.get("/properties", { params, signal }).then(unwrapPage),
  featured: () => http.get("/properties/featured").then(unwrap),
  recent: () => http.get("/properties/recent").then(unwrap),
  getBySlug: (slug) => http.get(`/properties/${encodeURIComponent(slug)}`).then(unwrap),
  related: (slug) => http.get(`/properties/${encodeURIComponent(slug)}/related`).then(unwrap),
  locations: () => http.get("/locations").then(unwrap),
};

// ─── Administrativo ──────────────────────────────────────────
export const adminPropertyApi = {
  list: (params, signal) => http.get("/admin/properties", { params, signal }).then(unwrapPage),
  get: (id) => http.get(`/admin/properties/${id}`).then(unwrap),
  create: (payload) => http.post("/admin/properties", payload).then(unwrap),
  update: (id, payload) => http.put(`/admin/properties/${id}`, payload).then(unwrap),
  remove: (id) => http.delete(`/admin/properties/${id}`).then(unwrap),
  setStatus: (id, status) => http.patch(`/admin/properties/${id}/status`, { status }).then(unwrap),
  setFeatured: (id, featured) => http.patch(`/admin/properties/${id}/featured`, { featured }).then(unwrap),

  uploadImages: (id, files, onProgress) => {
    const form = new FormData();
    files.forEach((file) => form.append("images", file));
    return http
      .post(`/admin/properties/${id}/images`, form, {
        timeout: 120_000,
        onUploadProgress: (e) => onProgress?.(e.total ? Math.round((e.loaded / e.total) * 100) : 0),
      })
      .then(unwrap);
  },
  removeImage: (id, imageId) => http.delete(`/admin/properties/${id}/images/${imageId}`).then(unwrap),
  reorderImages: (id, imageIds) => http.patch(`/admin/properties/${id}/images/order`, { imageIds }).then(unwrap),
  setCover: (id, imageId) => http.patch(`/admin/properties/${id}/images/${imageId}/cover`).then(unwrap),
};
