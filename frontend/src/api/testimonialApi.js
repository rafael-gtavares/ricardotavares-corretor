import { http, unwrap } from "./httpClient";

export const testimonialApi = {
  listPublished: () => http.get("/testimonials").then(unwrap),
};

export const adminTestimonialApi = {
  list: () => http.get("/admin/testimonials").then(unwrap),
  create: (payload) => http.post("/admin/testimonials", payload).then(unwrap),
  update: (id, payload) => http.put(`/admin/testimonials/${id}`, payload).then(unwrap),
  remove: (id) => http.delete(`/admin/testimonials/${id}`).then(unwrap),
};
