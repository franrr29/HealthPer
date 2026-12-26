import { useInfiniteQuery } from "@tanstack/react-query";
import type { Page } from "@/types/pagination";

export function useCursorPages<T>(queryKey: unknown[], fetchPage: (cursor?: number) => Promise<Page<T>>) {
  const query = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam }) => fetchPage(pageParam),
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });

  return { ...query, items: query.data?.pages.flatMap((page) => page.items) ?? [] };
}
