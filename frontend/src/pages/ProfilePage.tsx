import { ObservationList } from '@/components/observation/ObservationList';
import { Avatar } from '@/components/ui/Avatar';
import { useObservations } from '@/hooks/useObservations';
import { useTelegramUser } from '@/lib/telegram';

export function ProfilePage() {
  const user = useTelegramUser();
  // The mock service has no per-user endpoint, so this fetches everything
  // and filters client-side — fine at demo scale, but a real backend should
  // add a `authorId` filter to ObservationService.list rather than shipping
  // every observation to every client.
  const { observations, isLoading, isError } = useObservations({});
  const mine = observations.filter((o) => o.author.id === 'you');

  return (
    <div>
      <header className="flex items-center gap-3 px-4 pb-4 pt-6">
        <Avatar author={{ name: user.firstName, photoUrl: user.photoUrl }} size="md" />
        <div>
          <h1 className="font-display text-lg text-star">
            {user.firstName}
            {user.lastName ? ` ${user.lastName}` : ''}
          </h1>
          {user.username && <p className="text-sm text-star-dim">@{user.username}</p>}
        </div>
      </header>

      <div className="px-4 pb-2">
        <h2 className="font-display text-sm text-star-dim">Your observations</h2>
      </div>

      <ObservationList observations={mine} isLoading={isLoading} isError={isError} />
    </div>
  );
}
