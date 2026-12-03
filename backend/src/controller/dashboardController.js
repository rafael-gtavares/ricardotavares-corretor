import { ok } from "../helpers/response.js";
import * as dashboardService from "../services/dashboardService.js";

// GET /api/admin/dashboard/summary
export async function getSummary(req, res) {
  return ok(res, await dashboardService.getSummary());
}

// GET /api/admin/dashboard/charts
export async function getCharts(req, res) {
  return ok(res, await dashboardService.getCharts());
}

// GET /api/admin/dashboard/activity
export async function getActivity(req, res) {
  return ok(res, await dashboardService.getActivity());
}
