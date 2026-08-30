import { cn, initialsFor } from '@/lib/utils';
import type { Author } from '@/types';

interface AvatarProps {
  author: Pick<Author, 'name' | 'photoUrl'>;
  size?: 'sm' | 'md';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  sm: 'h-6 w-6 text-[10px]',
  md: 'h-9 w-9 text-xs',
};

/** Author photo, or a letter fallback on the space palette when there isn't one. */
export function Avatar({ author, size = 'md', className }: AvatarProps) {
  if (author.photoUrl) {
    return (
      <img
        src={author.photoUrl}
        alt={author.name}
        className={cn('rounded-full object-cover', SIZE_CLASSES[size], className)}
      />
    );
  }

  return (
    <span
      className={cn(
        'flex items-center justify-center rounded-full bg-space-line font-mono font-medium text-star-dim',
        SIZE_CLASSES[size],
        className,
      )}
      aria-hidden
    >
      {initialsFor(author.name)}
    </span>
  );
}
