import { http, unwrap } from "./httpClient";

export const dashboardApi = {
  summary: () => http.get("/admin/dashboard/summary").then(unwrap),
  charts: () => http.get("/admin/dashboard/charts").then(unwrap),
  activity: () => http.get("/admin/dashboard/activity").then(unwrap),
};
