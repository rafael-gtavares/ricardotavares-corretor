import { Property } from "../model/Property.js";
import { Lead } from "../model/Lead.js";
import { LEAD_STATUSES, PUBLIC_SEARCH_STATUSES, PURPOSE_VALUES, STATUS_VALUES } from "../constants/propertyEnums.js";

const TIMEZONE = "America/Sao_Paulo";

// Transforma [{ _id: "x", count }] em { x: count } incluindo chaves zeradas.
function toCountMap(rows, keys) {
  const map = Object.fromEntries(keys.map((k) => [k, 0]));
  for (const row of rows) if (row._id != null) map[row._id] = row.count;
  return map;
}

// Indicadores principais, calculados no MongoDB em uma única agregação.
export async function getSummary() {
  const [[facets], newLeads, totalLeads] = await Promise.all([
    Property.aggregate([
      {
        $facet: {
          total: [{ $count: "count" }],
          byStatus: [{ $group: { _id: "$status", count: { $sum: 1 } } }],
          featured: [{ $match: { featured: true, status: { $in: PUBLIC_SEARCH_STATUSES } } }, { $count: "count" }],
          withoutImages: [{ $match: { images: { $size: 0 } } }, { $count: "count" }],
        },
      },
    ]),
    Lead.countDocuments({ status: LEAD_STATUSES.NOVO }),
    Lead.countDocuments(),
  ]);

  return {
    total: facets.total[0]?.count || 0,
    byStatus: toCountMap(facets.byStatus, STATUS_VALUES),
    featured: facets.featured[0]?.count || 0,
    withoutImages: facets.withoutImages[0]?.count || 0,
    leads: { new: newLeads, total: totalLeads },
  };
}

// Lista "YYYY-MM" dos últimos N meses (inclui o atual), no fuso de São Paulo.
export function lastMonths(count, now = new Date()) {
  const [year, month] = new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE, year: "numeric", month: "2-digit" })
    .format(now)
    .split("-")
    .map(Number);
  const months = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(year, month - 1 - i, 1));
    months.push(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`);
  }
  return months;
}

export async function getCharts({ months = 12 } = {}) {
  const monthKeys = lastMonths(months);
  // Início aproximado do primeiro mês (folga de 1 dia cobre a diferença de fuso).
  const since = new Date(`${monthKeys[0]}-01T00:00:00Z`);
  since.setUTCDate(since.getUTCDate() - 1);

  const [facets] = await Property.aggregate([
      {
        $facet: {
          byCategory: [
            { $group: { _id: "$category", count: { $sum: 1 } } },
            { $lookup: { from: "categories", localField: "_id", foreignField: "_id", as: "category" } },
            { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },
            { $project: { _id: 0, name: { $ifNull: ["$category.name", "Sem categoria"] }, count: 1 } },
            { $sort: { count: -1 } },
          ],
          byPurpose: [{ $group: { _id: "$purpose", count: { $sum: 1 } } }],
          byStatus: [{ $group: { _id: "$status", count: { $sum: 1 } } }],
          timeline: [
            { $match: { createdAt: { $gte: since } } },
            {
              $group: {
                _id: {
                  month: { $dateToString: { format: "%Y-%m", date: "$createdAt", timezone: TIMEZONE } },
                  purpose: "$purpose",
                },
                count: { $sum: 1 },
              },
            },
          ],
        },
      },
    ]);

  const timeline = monthKeys.map((month) => {
    const entry = { month, total: 0, venda: 0, aluguel: 0 };
    for (const row of facets.timeline) {
      if (row._id.month === month) {
        entry[row._id.purpose] = row.count;
        entry.total += row.count;
      }
    }
    return entry;
  });

  return {
    byCategory: facets.byCategory,
    byPurpose: PURPOSE_VALUES.map((key) => ({ key, count: toCountMap(facets.byPurpose, PURPOSE_VALUES)[key] })),
    byStatus: STATUS_VALUES.map((key) => ({ key, count: toCountMap(facets.byStatus, STATUS_VALUES)[key] })),
    timeline,
  };
}

const ACTIVITY_FIELDS = "code slug title status purpose price featured createdAt updatedAt";

export async function getActivity(limit = 6) {
  const [recentlyCreated, recentlyUpdated, latestLeads] = await Promise.all([
    Property.find().select(ACTIVITY_FIELDS).sort({ createdAt: -1 }).limit(limit).lean(),
    Property.find().select(ACTIVITY_FIELDS).sort({ updatedAt: -1 }).limit(limit).lean(),
    Lead.find().select("name propertyCode propertyTitle source status createdAt").sort({ createdAt: -1 }).limit(5).lean(),
  ]);
  return { recentlyCreated, recentlyUpdated, latestLeads };
}
