export function paginate<T>(items: T[], page = 1, limit = 10) {
  const p = Math.max(1, page);
  const l = Math.max(1, limit);
  const start = (p - 1) * l;
  return {
    page: p,
    limit: l,
    total: items.length,
    pages: Math.ceil(items.length / l),
    data: items.slice(start, start + l)
  };
}
