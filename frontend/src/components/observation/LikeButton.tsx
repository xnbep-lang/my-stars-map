import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LikeButtonProps {
  liked: boolean;
  count: number;
  onToggle: () => void;
  size?: 'sm' | 'md';
}

/**
 * Used by both ObservationCard and the detail page, so the toggle animation
 * and haptic (fired inside useLikeObservation) feel identical everywhere.
 * A star rather than a heart — fits the subject, and doesn't visually
 * compete with any other icon in the app.
 */
export function LikeButton({ liked, count, onToggle, size = 'md' }: LikeButtonProps) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation(); // don't also open the detail page when liking from a card
        onToggle();
      }}
      className={cn(
        'flex items-center gap-1.5 rounded-full px-2 py-1 transition-colors',
        liked ? 'text-nebula-warm' : 'text-star-dim hover:text-star',
      )}
      aria-pressed={liked}
      aria-label={liked ? 'Unlike observation' : 'Like observation'}
    >
      <motion.span
        key={liked ? 'liked' : 'unliked'}
        initial={{ scale: 0.6 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 500, damping: 15 }}
        className="flex"
      >
        <Star className={size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'} fill={liked ? 'currentColor' : 'none'} />
      </motion.span>
      <span className={cn('data-readout', size === 'sm' ? 'text-xs' : 'text-sm')}>{count}</span>
    </button>
  );
}
