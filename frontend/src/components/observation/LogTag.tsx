import { cn } from '@/lib/utils';

interface LogTagProps {
  tag: string;
  className?: string;
}

/**
 * Renders an observation's sequential log tag (e.g. "26-08A") in the mono
 * data face. This is a real per-month sequence number, not decoration —
 * see root README > Design for the Messier/NGC-style reasoning.
 */
export function LogTag({ tag, className }: LogTagProps) {
  return <span className={cn('data-readout text-xs text-star-dim', className)}>#{tag}</span>;
}
