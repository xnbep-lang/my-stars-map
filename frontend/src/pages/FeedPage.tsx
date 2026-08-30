import { useState } from 'react';
import { ObservationList } from '@/components/observation/ObservationList';
import { SearchFilterBar } from '@/components/observation/SearchFilterBar';
import { useObservations } from '@/hooks/useObservations';
import type { ObservationFilters } from '@/types';

export function FeedPage() {
  const [filters, setFilters] = useState<ObservationFilters>({});
  const { observations, isLoading, isError, hasNextPage, fetchNextPage, isFetchingNextPage } = useObservations(filters);

  return (
    <div>
      <header className="px-4 pb-2 pt-5">
        <h1 className="font-display text-2xl text-star">My Stars Map</h1>
        <p className="text-sm text-star-dim">What's the sky been showing you?</p>
      </header>

      <SearchFilterBar filters={filters} onChange={setFilters} />

      <ObservationList
        observations={observations}
        isLoading={isLoading}
        isError={isError}
        hasNextPage={hasNextPage}
        onLoadMore={fetchNextPage}
        isFetchingNextPage={isFetchingNextPage}
      />
    </div>
  );
}
