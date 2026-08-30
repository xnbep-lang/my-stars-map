import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { observationService } from '@/services';
import { triggerHaptic } from '@/lib/telegram';
import { useLikeObservation } from './useLikeObservation';

/** A single observation plus its comments, for the detail page. Pass an
 *  empty string when there's no id yet (e.g. the create form) — both
 *  queries are simply disabled in that case rather than fetching. */
export function useObservation(id: string) {
  const queryClient = useQueryClient();
  const likeMutation = useLikeObservation();
  const enabled = id.length > 0;

  const observationQuery = useQuery({
    queryKey: ['observation', id],
    queryFn: () => observationService.getById(id),
    enabled,
  });

  const commentsQuery = useQuery({
    queryKey: ['observation', id, 'comments'],
    queryFn: () => observationService.listComments(id),
    enabled,
  });

  const commentMutation = useMutation({
    mutationFn: (text: string) => observationService.addComment(id, text),
    onSuccess: () => triggerHaptic('success'),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['observation', id, 'comments'] });
      queryClient.invalidateQueries({ queryKey: ['observation', id] });
      queryClient.invalidateQueries({ queryKey: ['observations'] });
    },
  });

  return {
    observation: observationQuery.data,
    isLoading: observationQuery.isLoading,
    isError: observationQuery.isError,
    comments: commentsQuery.data ?? [],
    commentsLoading: commentsQuery.isLoading,
    setLiked: (liked: boolean) => likeMutation.mutate({ id, liked }),
    addComment: commentMutation.mutate,
    isAddingComment: commentMutation.isPending,
  };
}
