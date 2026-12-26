export type Page<T> = {
  items: T[];
  nextCursor: number | null;
};
