export function getPagination({ page = 1, limit = 10 }) {
  return { page: Number(page), limit: Number(limit), skip: (page - 1) * Number(limit) };
}

export const buildMeta = (page, limit, total) => ({
  page, limit, total, totalPages: Math.ceil(total / limit),
});