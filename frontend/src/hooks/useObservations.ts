import { useInfiniteQuery } from '@tanstack/react-query';
import { observationService } from '@/services';
import type { ObservationFilters } from '@/types';

/**
 * Paginated, filterable observation feed. Wraps TanStack Query so every
 * screen that lists observations gets the same loading/error/cache/paging
 * behavior for free instead of each screen re-implementing it.
 */
export function useObservations(filters: ObservationFilters) {
  const query = useInfiniteQuery({
    queryKey: ['observations', filters],
    queryFn: ({ pageParam }) => observationService.list(filters, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });

  const observations = query.data?.pages.flatMap((page) => page.items) ?? [];

  return { ...query, observations };
}
