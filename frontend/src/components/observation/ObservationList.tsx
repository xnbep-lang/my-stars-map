import { ObservationCard } from './ObservationCard';
import { StatusView } from '@/components/ui/StatusView';
import type { Observation } from '@/types';

interface ObservationListProps {
  observations: Observation[];
  isLoading: boolean;
  isError: boolean;
  hasNextPage?: boolean;
  onLoadMore?: () => void;
  isFetchingNextPage?: boolean;
}

export function ObservationList({
  observations,
  isLoading,
  isError,
  hasNextPage,
  onLoadMore,
  isFetchingNextPage,
}: ObservationListProps) {
  if (isLoading) {
    return <StatusView state="loading" title="Scanning the log…" />;
  }

  if (isError) {
    return (
      <StatusView state="error" title="Couldn't load observations" description="Check your connection and try again." />
    );
  }

  if (observations.length === 0) {
    return (
      <StatusView
        state="empty"
        title="No observations logged yet"
        description="Point your scope — or just your eyes — at something and record your first entry."
      />
    );
  }

  return (
    <div className="flex flex-col gap-3 px-4 pb-4">
      {observations.map((obs, i) => (
        <ObservationCard key={obs.id} observation={obs} index={i} />
      ))}

      {hasNextPage && (
        <button
          type="button"
          onClick={onLoadMore}
          disabled={isFetchingNextPage}
          className="mt-2 rounded-full border border-space-line py-2 text-sm text-star-dim transition-colors active:bg-space-deep disabled:opacity-50"
        >
          {isFetchingNextPage ? 'Loading…' : 'Load more'}
        </button>
      )}
    </div>
  );
}
