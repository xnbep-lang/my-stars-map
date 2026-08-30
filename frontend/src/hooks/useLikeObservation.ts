import { useMutation, useQueryClient, type InfiniteData } from '@tanstack/react-query';
import { observationService } from '@/services';
import { triggerHaptic } from '@/lib/telegram';
import type { Observation, Page } from '@/types';

/**
 * Centralizes the like/unlike mutation so the optimistic-update logic lives
 * in one place instead of being duplicated between the feed card and the
 * detail page. Both call this hook and get the same instant-feeling toggle,
 * with the same rollback-on-error behavior.
 */
export function useLikeObservation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, liked }: { id: string; liked: boolean }) => observationService.setLiked(id, liked),

    onMutate: async ({ id, liked }) => {
      triggerHaptic('light');

      const patch = (obs: Observation): Observation =>
        obs.id === id && obs.likedByMe !== liked
          ? { ...obs, likedByMe: liked, likeCount: obs.likeCount + (liked ? 1 : -1) }
          : obs;

      await queryClient.cancelQueries({ queryKey: ['observation', id] });
      await queryClient.cancelQueries({ queryKey: ['observations'] });

      const previousDetail = queryClient.getQueryData<Observation | null>(['observation', id]);
      if (previousDetail) queryClient.setQueryData(['observation', id], patch(previousDetail));

      queryClient.setQueriesData<InfiniteData<Page<Observation>>>({ queryKey: ['observations'] }, (data) =>
        data && { ...data, pages: data.pages.map((page) => ({ ...page, items: page.items.map(patch) })) },
      );

      return { previousDetail };
    },

    onError: (_err, { id }, context) => {
      // Feed rows self-correct via the invalidation in onSettled below —
      // only the detail cache needs an explicit rollback here.
      if (context?.previousDetail) queryClient.setQueryData(['observation', id], context.previousDetail);
    },

    onSettled: (_data, _err, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['observation', id] });
      queryClient.invalidateQueries({ queryKey: ['observations'] });
    },
  });
}
