export interface Page<T> {
  items: T[];
  nextCursor: number | null;
}

// expects one row more than the limit, which only signals that another page exists
export function toPage<T extends { id: number }>(rows: T[], limit: number): Page<T> {
  const items = rows.slice(0, limit);

  return { items, nextCursor: rows.length > limit ? items[items.length - 1].id : null };
}
