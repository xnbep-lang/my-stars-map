import type { ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MapPin, Thermometer, Moon, Telescope } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { StatusView } from '@/components/ui/StatusView';
import { LogTag } from '@/components/observation/LogTag';
import { LikeButton } from '@/components/observation/LikeButton';
import { PhotoGallery } from '@/components/observation/PhotoGallery';
import { CommentSection } from '@/components/observation/CommentSection';
import { useObservation } from '@/hooks/useObservation';
import { useLikeObservation } from '@/hooks/useLikeObservation';
import { useTelegramBackButton } from '@/lib/telegram';
import { formatObservationDateTime } from '@/lib/utils';

function ReadoutItem({ icon, label, value }: { icon?: ReactNode; label: string; value: string }) {
  return (
    <div>
      <dt className="flex items-center gap-1 text-[10px] uppercase tracking-wide text-star-dim/70">
        {icon} {label}
      </dt>
      <dd className="mt-0.5 text-star">{value}</dd>
    </div>
  );
}

export function ObservationDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { observation, isLoading, isError, comments, commentsLoading, addComment, isAddingComment } = useObservation(id);
  const likeMutation = useLikeObservation();

  useTelegramBackButton(() => navigate(-1), true);

  if (isLoading) return <StatusView state="loading" title="Loading observation…" />;
  if (isError || !observation) return <StatusView state="error" title="Observation not found" />;

  return (
    <div>
      <header className="flex items-center justify-between px-4 pb-2 pt-5">
        <button type="button" onClick={() => navigate(-1)} className="text-sm text-star-dim">
          ← Back
        </button>
        <LogTag tag={observation.logTag} />
      </header>

      <PhotoGallery photos={observation.photos} />

      <div className="px-4 pt-3">
        <div className="flex items-center gap-2">
          <Avatar author={observation.author} size="sm" />
          <span className="text-sm text-star-dim">{observation.author.name}</span>
        </div>

        <h1 className="mt-2 font-display text-xl text-star">{observation.title}</h1>
        <p className="mt-1 text-sm text-star-dim">{observation.description}</p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {observation.skyObjects.map((obj) => (
            <Badge key={obj.id} variant="cool">
              {obj.catalogId ?? obj.name}
            </Badge>
          ))}
          {observation.tags.map((tag) => (
            <Badge key={tag}>{tag}</Badge>
          ))}
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-space-line bg-space-deep p-3 data-readout text-xs">
          <ReadoutItem icon={<MapPin className="h-3.5 w-3.5" />} label="Location" value={observation.location.label} />
          <ReadoutItem label="Date & time" value={formatObservationDateTime(observation.date, observation.time)} />
          {observation.instrument && (
            <ReadoutItem
              icon={<Telescope className="h-3.5 w-3.5" />}
              label="Instrument"
              value={observation.instrument.label ?? observation.instrument.type}
            />
          )}
          {observation.weather?.seeing && <ReadoutItem label="Seeing" value={observation.weather.seeing} />}
          {observation.weather?.transparency && <ReadoutItem label="Transparency" value={observation.weather.transparency} />}
          {observation.weather?.moonPhase && (
            <ReadoutItem icon={<Moon className="h-3.5 w-3.5" />} label="Moon phase" value={observation.weather.moonPhase.replace(/-/g, ' ')} />
          )}
          {observation.weather?.temperatureC !== undefined && (
            <ReadoutItem icon={<Thermometer className="h-3.5 w-3.5" />} label="Temp" value={`${observation.weather.temperatureC}°C`} />
          )}
        </dl>

        {observation.notes && (
          <div className="mt-3">
            <h3 className="mb-1 font-display text-sm text-star-dim">Notes</h3>
            <p className="text-sm text-star-dim">{observation.notes}</p>
          </div>
        )}

        <div className="mt-4 border-t border-space-line pt-3">
          <LikeButton
            liked={observation.likedByMe}
            count={observation.likeCount}
            onToggle={() => likeMutation.mutate({ id: observation.id, liked: !observation.likedByMe })}
          />
        </div>
      </div>

      <div className="mt-4 border-t border-space-line" />
      <CommentSection comments={comments} isLoading={commentsLoading} onAdd={addComment} isAdding={isAddingComment} />
    </div>
  );
}
