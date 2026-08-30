import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, MapPin } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { LogTag } from './LogTag';
import { LikeButton } from './LikeButton';
import { useLikeObservation } from '@/hooks/useLikeObservation';
import { formatObservationDateTime } from '@/lib/utils';
import type { Observation } from '@/types';

interface ObservationCardProps {
  observation: Observation;
  /** Position in the list — staggers the entrance animation, capped so a long feed doesn't queue forever. */
  index: number;
}

export function ObservationCard({ observation, index }: ObservationCardProps) {
  const navigate = useNavigate();
  const likeMutation = useLikeObservation();

  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index, 6) * 0.04 }}
      onClick={() => navigate(`/observations/${observation.id}`)}
      className="cursor-pointer rounded-2xl border border-space-line bg-space-deep p-4 transition-colors active:bg-space-line/60"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <Avatar author={observation.author} size="sm" />
          <span className="truncate text-sm text-star-dim">{observation.author.name}</span>
        </div>
        <LogTag tag={observation.logTag} className="shrink-0" />
      </div>

      {observation.photos[0] && (
        <img src={observation.photos[0].url} alt="" className="mt-3 h-40 w-full rounded-xl object-cover" />
      )}

      <h3 className="mt-3 font-display text-base text-star">{observation.title}</h3>
      <p className="mt-1 line-clamp-2 text-sm text-star-dim">{observation.description}</p>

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

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-space-line pt-3">
        <div className="flex min-w-0 items-center gap-3 text-xs text-star-dim">
          <span className="data-readout shrink-0">{formatObservationDateTime(observation.date, observation.time)}</span>
          <span className="flex min-w-0 items-center gap-1">
            <MapPin className="h-3 w-3 shrink-0" />
            <span className="truncate">{observation.location.label}</span>
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <LikeButton
            liked={observation.likedByMe}
            count={observation.likeCount}
            size="sm"
            onToggle={() => likeMutation.mutate({ id: observation.id, liked: !observation.likedByMe })}
          />
          <span className="flex items-center gap-1 text-xs text-star-dim">
            <MessageCircle className="h-3.5 w-3.5" /> {observation.commentCount}
          </span>
        </div>
      </div>
    </motion.article>
  );
}
