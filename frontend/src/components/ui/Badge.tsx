import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type BadgeVariant = 'neutral' | 'warm' | 'cool';

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'border-space-line bg-space-deep text-star-dim',
  warm: 'border-nebula-warm/30 bg-nebula-warm/10 text-nebula-warm',
  cool: 'border-nebula-cool/30 bg-nebula-cool/10 text-nebula-cool',
};

/**
 * One pill component for sky-object tags, free-form tags, and category
 * labels, used in ObservationCard, the detail page, and the filter bar —
 * instead of three near-identical `<span>`s drifting apart over time.
 */
export function Badge({ children, variant = 'neutral', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        VARIANT_CLASSES[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
