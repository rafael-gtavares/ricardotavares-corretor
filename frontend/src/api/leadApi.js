import { http, unwrap, unwrapPage } from "./httpClient";

export const leadApi = {
  create: (payload) => http.post("/leads", payload).then(unwrap),
};

export const adminLeadApi = {
  list: (params, signal) => http.get("/admin/leads", { params, signal }).then(unwrapPage),
  setStatus: (id, status) => http.patch(`/admin/leads/${id}/status`, { status }).then(unwrap),
};
