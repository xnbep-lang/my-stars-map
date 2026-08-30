import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { ObservationForm } from '@/components/observation/ObservationForm/ObservationForm';
import { StatusView } from '@/components/ui/StatusView';
import { useObservation } from '@/hooks/useObservation';
import { triggerHaptic, useTelegramBackButton } from '@/lib/telegram';
import { observationService } from '@/services';
import type { ObservationInput } from '@/types';

/** Handles both "/new" (create) and "/observations/:id/edit" (edit) — the
 *  only difference is whether `id` is present, so one page covers both
 *  instead of two near-duplicate ones. */
export function ObservationFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  useTelegramBackButton(() => navigate(-1), true);

  const { observation, isLoading } = useObservation(id ?? '');

  const createMutation = useMutation({
    mutationFn: (input: ObservationInput) => observationService.create(input),
    onSuccess: (created) => {
      triggerHaptic('success');
      queryClient.invalidateQueries({ queryKey: ['observations'] });
      navigate(`/observations/${created.id}`);
    },
  });

  const updateMutation = useMutation({
    mutationFn: (input: ObservationInput) => observationService.update(id as string, input),
    onSuccess: (updated) => {
      triggerHaptic('success');
      queryClient.invalidateQueries({ queryKey: ['observations'] });
      queryClient.invalidateQueries({ queryKey: ['observation', updated.id] });
      navigate(`/observations/${updated.id}`);
    },
  });

  if (isEditing && isLoading) {
    return <StatusView state="loading" title="Loading observation…" />;
  }

  return (
    <div>
      <header className="px-4 pb-2 pt-5">
        <h1 className="font-display text-xl text-star">{isEditing ? 'Edit observation' : 'Log an observation'}</h1>
      </header>
      <ObservationForm
        initial={observation ?? undefined}
        onSubmit={(input) => (isEditing ? updateMutation.mutate(input) : createMutation.mutate(input))}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        submitLabel={isEditing ? 'Save changes' : 'Log observation'}
      />
    </div>
  );
}
